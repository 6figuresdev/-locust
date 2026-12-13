import { NextResponse } from "next/server";
// Submits the user-signed transaction as a private Jito bundle (not the public mempool). No fallback to public submission.
const JITO = process.env.JITO_URL || "https://mainnet.block-engine.jito.wtf/api/v1/bundles";
const RPC = process.env.SOLANA_MAINNET_RPC || "https://api.mainnet-beta.solana.com";
const J = { "content-type": "application/json" };
export async function POST(req) {
  const { tx } = await req.json();
  if (!tx || tx.length < 200) return NextResponse.json({ error: "signed tx required" }, { status: 400 });
  try {
    const r = await fetch(JITO, { method: "POST", headers: J, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "sendBundle", params: [[tx], { encoding: "base64" }] }) });
    const j = await r.json(); if (j.error) throw new Error(j.error.message || "Jito rejected the bundle");
    return NextResponse.json({ bundleId: j.result });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
export async function GET(req) {
  const sig = new URL(req.url).searchParams.get("sig"); if (!sig) return NextResponse.json({ error: "sig required" }, { status: 400 });
  try {
    const r = await fetch(RPC, { method: "POST", headers: J, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getSignatureStatuses", params: [[sig], { searchTransactionHistory: true }] }) });
    const v = (await r.json()).result?.value?.[0];
    return NextResponse.json({ status: v?.confirmationStatus || "pending", err: v?.err || null });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
