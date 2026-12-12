import { NextResponse } from "next/server";
import eq from "../../../data/equities.json";
// Resolves tokenized equities by symbol via pool search (CoinGecko onchain / GeckoTerminal).
// SAFETY: scam clones can reuse a ticker. We pick the mint with the most liquidity, but
// ALWAYS verify the mint against the issuer (xstocks.fi) before trusting it. Pin verified mints in data/equities.json.
const key = process.env.COINGECKO_API_KEY;
const base = key ? "https://pro-api.coingecko.com/api/v3/onchain" : "https://api.geckoterminal.com/api/v2";
const headers = key ? { "x-cg-pro-api-key": key, accept: "application/json" } : { accept: "application/json" };
async function resolve(e) {
  const url = e.mint
    ? `${base}/networks/solana/tokens/${e.mint}/pools`
    : `${base}/search/pools?query=${encodeURIComponent(e.symbol)}&network=solana`;
  const r = await fetch(url, { headers, cache: "no-store" }); if (!r.ok) throw new Error(e.symbol + " lookup " + r.status);
  const byMint = {};
  for (const p of (await r.json()).data || []) {
    const a = p.attributes, mint = (p.relationships?.base_token?.data?.id || "").replace("solana_", "");
    if (!mint || (!e.mint && (a.name || "").split(" / ")[0].trim() !== e.symbol)) continue;
    const m = (byMint[mint] ||= { mint, pools: [], liquidityUsd: 0, topPoolUsd: 0, volume24hUsd: 0, priceUsd: Number(a.base_token_price_usd || 0) });
    const l = Number(a.reserve_in_usd || 0); m.pools.push(l); m.topPoolUsd = Math.max(m.topPoolUsd, l); m.volume24hUsd += Number(a.volume_usd?.h24 || 0);
  }
  for (const m of Object.values(byMint)) { m.liquidityUsd = m.pools.sort((a, b) => b - a).slice(0, 3).reduce((s, x) => s + x, 0); delete m.pools; }
  const best = Object.values(byMint).sort((x, y) => y.liquidityUsd - x.liquidityUsd)[0];
  if (!best) throw new Error(e.symbol + " not found");
  return { symbol: e.symbol, name: e.name, pinned: !!e.mint, ...best };
}
export async function GET() {
  const res = await Promise.allSettled(eq.map(resolve));
  const equities = res.filter((x) => x.status === "fulfilled").map((x) => x.value);
  return NextResponse.json({ equities, failed: res.filter((x) => x.status === "rejected").length });
}
