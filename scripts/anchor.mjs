// Anchors a passport hash on Solana using the Memo program (devnet by default).
import { Connection, Keypair, Transaction, TransactionInstruction, PublicKey, sendAndConfirmTransaction } from "@solana/web3.js";
import fs from "fs";
const hash = process.argv[2];
if (!hash) { console.error("usage: node scripts/anchor.mjs <sha256>"); process.exit(1); }
const kp = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(process.env.ANCHOR_KEYPAIR || "./keypair.json", "utf8"))));
const conn = new Connection(process.env.SOLANA_RPC || "https://api.devnet.solana.com", "confirmed");
const ix = new TransactionInstruction({
  keys: [], programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"),
  data: Buffer.from(`locust:v0:${hash}`),
});
const sig = await sendAndConfirmTransaction(conn, new Transaction().add(ix), [kp]);
console.log("anchored:", sig);
