import { NextResponse } from "next/server";
// Real executable-route check: asks Jupiter what selling `sizeUsd` of a token into USDC would actually return.
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const jkey = process.env.JUPITER_API_KEY;
const JUP = jkey ? "https://api.jup.ag/swap/v1" : process.env.JUPITER_API_URL || "https://lite-api.jup.ag/swap/v1";
const gkey = process.env.COINGECKO_API_KEY;
const GBASE = gkey ? "https://pro-api.coingecko.com/api/v3/onchain" : "https://api.geckoterminal.com/api/v2";
export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const mint = q.get("mint"), sizeUsd = Number(q.get("sizeUsd")), slippageBps = Number(q.get("slippageBps") || 50);
  if (!mint || !(sizeUsd > 0)) return NextResponse.json({ error: "mint and sizeUsd required" }, { status: 400 });
  try {
    const t = await fetch(`${GBASE}/networks/solana/tokens/${mint}`, { headers: gkey ? { "x-cg-pro-api-key": gkey } : {}, cache: "no-store" });
    if (!t.ok) throw new Error("Token price lookup failed (" + t.status + ")");
    const at = (await t.json()).data.attributes, price = Number(at.price_usd), dec = Number(at.decimals);
    if (!(price > 0)) throw new Error("No reference price for this token");
    const amount = BigInt(Math.floor((sizeUsd / price) * 10 ** dec)).toString();
    const r = await fetch(`${JUP}/quote?inputMint=${mint}&outputMint=${USDC}&amount=${amount}&slippageBps=${slippageBps}`, { headers: jkey ? { "x-api-key": jkey } : {}, cache: "no-store" });
    const j = await r.json();
    if (!r.ok || !j.outAmount) throw new Error(j.error || j.message || "No route found (" + r.status + ")");
    const out = Number(j.outAmount) / 1e6;
    return NextResponse.json({
      source: "jupiter", referencePriceUsd: price, quotedProceedsUsd: Math.round(out), lossUsd: Math.round(sizeUsd - out),
      lossPct: +((1 - out / sizeUsd) * 100).toFixed(2), hops: j.routePlan?.length || 0,
      venues: [...new Set((j.routePlan || []).map((x) => x.swapInfo?.label).filter(Boolean))], routePriceImpactPct: j.priceImpactPct, slippageBps,
    });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
