import { NextResponse } from "next/server";
import { createHash } from "crypto";

export async function POST(req) {
  const result = await req.json();
  const report = { protocol: "locust-exit-passport/v0", generatedAt: new Date().toISOString(), result };
  const hash = createHash("sha256").update(JSON.stringify(report)).digest("hex");
  return NextResponse.json({ report, sha256: hash, anchor: `node scripts/anchor.mjs ${hash}` });
}
