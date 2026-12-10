import { NextResponse } from "next/server";
import { simulate } from "../../../lib/exit";
import { topPool } from "../../../lib/gecko";

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const sizeUsd = Number(q.get("sizeUsd") || 0);
  const tranches = Math.max(1, Number(q.get("tranches") || 1));
  const mint = q.get("mint");
  if (!(sizeUsd > 0)) return NextResponse.json({ error: "sizeUsd required" }, { status: 400 });
  try {
    if (!mint) {
      const sim = simulate({ sizeUsd, liquidityUsd: 19200000, volume24hUsd: 3000000, tranches });
      return NextResponse.json({ source: "demo", confidence: "low (illustrative)", ...sim });
    }
    const { top, poolCount } = await topPool(mint);
    const sim = simulate({ sizeUsd, liquidityUsd: top.liquidityUsd, volume24hUsd: top.volume24hUsd, tranches });
    return NextResponse.json({ source: "coingecko-onchain", mint, pool: top.name, poolAddress: top.address, poolCount, confidence: poolCount > 1 ? "medium" : "low", ...sim });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
