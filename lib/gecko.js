// Pool data via CoinGecko onchain API (paid key) or public GeckoTerminal.
// TODO: verify endpoint paths against current CoinGecko docs.
// TODO: add CoinGecko RWA API lookup to discover tokenized equities automatically.
export async function topPool(mint) {
  const key = process.env.COINGECKO_API_KEY;
  const base = key ? "https://pro-api.coingecko.com/api/v3/onchain" : "https://api.geckoterminal.com/api/v2";
  const headers = key ? { "x-cg-pro-api-key": key, accept: "application/json" } : { accept: "application/json" };
  const res = await fetch(`${base}/networks/solana/tokens/${mint}/pools`, { headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Pool lookup failed (${res.status})`);
  const json = await res.json();
  const pools = (json.data || []).map((p) => ({
    address: p.attributes.address,
    name: p.attributes.name,
    liquidityUsd: Number(p.attributes.reserve_in_usd),
    volume24hUsd: Number(p.attributes.volume_usd?.h24 || 0),
    priceUsd: Number(p.attributes.base_token_price_usd || 0),
  }));
  if (!pools.length) throw new Error("No pools found for this mint");
  pools.sort((a, b) => b.liquidityUsd - a.liquidityUsd);
  return { top: pools[0], poolCount: pools.length, totalLiquidityUsd: pools.reduce((s, p) => s + p.liquidityUsd, 0), top3LiquidityUsd: pools.slice(0, 3).reduce((s, p) => s + p.liquidityUsd, 0) };
}
