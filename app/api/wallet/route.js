import { NextResponse } from "next/server";
import { topPool } from "../../../lib/gecko";
import eq from "../../../data/equities.json";
// Reads a wallet's SPL / Token-2022 balances, then prices them and gets liquidity from CoinGecko onchain / GeckoTerminal.
// Use your own RPC (SOLANA_MAINNET_RPC) - the public endpoint is rate limited.
const RPC = process.env.SOLANA_MAINNET_RPC || "https://api.mainnet-beta.solana.com";
const PROGRAMS = ["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"];
async function rpc(method, params) {
  const r = await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j.result;
}
export async function GET(req) {
  const owner = new URL(req.url).searchParams.get("owner");
  if (!owner || owner.length < 32) return NextResponse.json({ error: "owner required" }, { status: 400 });
  try {
    const bal = {};
    for (const pid of PROGRAMS) {
      const r = await rpc("getTokenAccountsByOwner", [owner, { programId: pid }, { encoding: "jsonParsed" }]);
      for (const a of r.value) { const i = a.account.data.parsed.info; const ui = i.tokenAmount.uiAmount || 0; if (ui > 0) bal[i.mint] = (bal[i.mint] || 0) + ui; }
    }
    const key = process.env.COINGECKO_API_KEY;
    const base = key ? "https://pro-api.coingecko.com/api/v3/onchain" : "https://api.geckoterminal.com/api/v2";
    const headers = key ? { "x-cg-pro-api-key": key, accept: "application/json" } : { accept: "application/json" };
    const eqm = eq.map((x) => x.mint).filter(Boolean);
    const mints = Object.keys(bal).filter((m) => !eqm.length || eqm.includes(m));
    const out = [];
    for (let i = 0; i < mints.length; i += 30) {
      const r = await fetch(`${base}/networks/solana/tokens/multi/${mints.slice(i, i + 30).join(",")}`, { headers, cache: "no-store" });
      if (!r.ok) continue;
      for (const t of (await r.json()).data || []) {
        const at = t.attributes, v = Number(at.price_usd || 0) * (bal[at.address] || 0), liq = Number(at.total_reserve_in_usd || 0);
        if (v >= 1) out.push({ mint: at.address, symbol: at.symbol, name: at.name, valueUsd: v, liquidityUsd: liq });
      }
    }
    out.sort((a, b) => b.valueUsd - a.valueUsd);
    const top = out.slice(0, 8);
    await Promise.all(top.map(async (h) => { try { h.liquidityUsd = (await topPool(h.mint)).totalLiquidityUsd; } catch {} }));
    return NextResponse.json({ holdings: top });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
