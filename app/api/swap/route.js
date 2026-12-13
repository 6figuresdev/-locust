import { NextResponse } from "next/server";
// Builds an unsigned Jupiter swap (token -> USDC) with a Jito tip, for the user's wallet to sign. Nothing is sent here.
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const jkey = process.env.JUPITER_API_KEY;
const JUP = jkey ? "https://api.jup.ag/swap/v1" : process.env.JUPITER_API_URL || "https://lite-api.jup.ag/swap/v1";
const gkey = process.env.COINGECKO_API_KEY;
const GBASE = gkey ? "https://pro-api.coingecko.com/api/v3/onchain" : "https://api.geckoterminal.com/api/v2";
export async function POST(req) {
  const { mint, sizeUsd, wallet, slippageBps = 50, tipLamports = 100000 } = await req.json();
  if (!mint || !wallet || wallet.length < 32 || !(sizeUsd > 0)) return NextResponse.json({ error: "mint, wallet, sizeUsd required" }, { status: 400 });
  const tip = Math.max(1000, Math.min(5000000, Math.floor(tipLamports))), slip = Math.max(1, Math.min(500, Math.floor(slippageBps)));
  try {
    const t = await fetch(`${GBASE}/networks/solana/tokens/${mint}`, { headers: gkey ? { "x-cg-pro-api-key": gkey } : {}, cache: "no-store" });
    if (!t.ok) throw new Error("Token price lookup failed (" + t.status + ")");
    const at = (await t.json()).data.attributes, price = Number(at.price_usd), dec = Number(at.decimals);
    if (!(price > 0)) throw new Error("No reference price for this token");
    const amount = BigInt(Math.floor((sizeUsd / price) * 10 ** dec)).toString();
    const h = { "content-type": "application/json", ...(jkey ? { "x-api-key": jkey } : {}) };
    const qr = await fetch(`${JUP}/quote?inputMint=${mint}&outputMint=${USDC}&amount=${amount}&slippageBps=${slip}`, { headers: h, cache: "no-store" });
    const quote = await qr.json(); if (!qr.ok || !quote.outAmount) throw new Error(quote.error || quote.message || "No route found");
    const sr = await fetch(`${JUP}/swap`, { method: "POST", headers: h, body: JSON.stringify({ quoteResponse: quote, userPublicKey: wallet, wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true, prioritizationFeeLamports: { jitoTipLamports: tip } }) });
    const sw = await sr.json(); if (!sr.ok || !sw.swapTransaction) throw new Error(sw.error || sw.message || "Swap build failed");
    return NextResponse.json({ swapTransaction: sw.swapTransaction, expectedUsd: Number(quote.outAmount) / 1e6, minUsd: Number(quote.otherAmountThreshold) / 1e6, venues: [...new Set((quote.routePlan || []).map((x) => x.swapInfo?.label).filter(Boolean))], slippageBps: slip, tipLamports: tip });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
