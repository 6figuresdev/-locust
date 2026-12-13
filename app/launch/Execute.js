"use client";
import { useState } from "react";
import { VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";
const usd = (n) => "$" + (Math.round(n * 100) / 100).toLocaleString("en-US");
const b64 = (u) => { let s = ""; u.forEach((c) => (s += String.fromCharCode(c))); return btoa(s); };
const H = { "content-type": "application/json" };
const cfg = () => { try { return JSON.parse(localStorage.getItem("locust.settings") || "{}"); } catch { return {}; } };
export default function Execute({ p, amountUsd, wallet }) {
  const [st, setSt] = useState("idle"), [rv, setRv] = useState(null), [err, setErr] = useState(""), [ok, setOk] = useState(false), [sig, setSig] = useState("");
  async function prepare() {
    const c = cfg(), cap = c.maxExecUsd ?? 10;
    if (amountUsd > cap) return setErr(`This ${usd(amountUsd)} sale is above your execution cap of ${usd(cap)}. Raise it in Settings, or split into more tranches.`);
    setErr(""); setSt("building");
    const r = await fetch("/api/swap", { method: "POST", headers: H, body: JSON.stringify({ mint: p.mint, sizeUsd: amountUsd, wallet, slippageBps: c.slippageBps || 50, tipLamports: c.tipLamports || 100000 }) });
    const j = await r.json(); if (!r.ok) { setSt("idle"); return setErr(j.error || "Could not build the swap"); } setRv(j); setOk(false); setSt("review");
  }
  async function send() {
    let s = "";
    try {
      setErr(""); setSt("signing");
      const tx = VersionedTransaction.deserialize(Uint8Array.from(atob(rv.swapTransaction), (c) => c.charCodeAt(0)));
      const signed = await window.phantom.solana.signTransaction(tx); s = bs58.encode(signed.signatures[0]);
      setSt("sending"); const r = await fetch("/api/submit", { method: "POST", headers: H, body: JSON.stringify({ tx: b64(signed.serialize()) }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error || "Submit failed"); setSig(s);
      for (let i = 0; i < 30; i++) {
        await new Promise((x) => setTimeout(x, 2000)); const q = await (await fetch("/api/submit?sig=" + s)).json();
        if (q.err) throw new Error("Transaction failed on-chain"); if (q.status === "confirmed" || q.status === "finalized") return setSt("done");
      }
      throw new Error("Not confirmed within 60s. The bundle may not have landed (nothing is charged unless it does). Check the explorer link.");
    } catch (e) { setErr(e.message || "Cancelled"); if (s) { setRv(null); setSt("idle"); } else setSt("review"); }
  }
  const busy = st === "building" || st === "signing" || st === "sending";
  return (<div style={{ marginTop: 14 }}>
    {err && <div className="note err">{err}</div>}
    {(st === "idle" || st === "building") && <button className="btn big" disabled={busy} onClick={prepare}>{st === "building" ? "Building swap…" : `Prepare real sale of ${usd(amountUsd)}`}</button>}
    {(st === "review" || busy && rv) && st !== "building" && rv && <div className="verdict">
      <b>Review before signing</b>
      <div className="row"><span>Sell</span><b>{usd(amountUsd)} of {p.s}</b></div>
      <div className="row"><span>Expected / minimum</span><b>{usd(rv.expectedUsd)} / {usd(rv.minUsd)} USDC</b></div>
      <div className="row"><span>Route</span><b>{rv.venues.join(", ") || "n/a"}</b></div>
      <div className="row"><span>Slippage / Jito tip</span><b>{rv.slippageBps} bps / {rv.tipLamports} lamports</b></div>
      <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "12px 0" }}><input type="checkbox" style={{ width: "auto" }} checked={ok} onChange={(e) => setOk(e.target.checked)} />This is a real mainnet transaction. I understand it is experimental and I will review it in Phantom.</label>
      <button className="btn big" disabled={!ok || busy} onClick={send}>{st === "signing" ? "Approve in Phantom…" : st === "sending" ? "Sending privately…" : "Sign & send"}</button></div>}
    {sig && <div className="note">{st === "done" ? "Confirmed. " : "Submitted. "}<a style={{ color: "var(--acc)" }} href={"https://solscan.io/tx/" + sig} target="_blank" rel="noreferrer">View on Solscan</a></div>}
    <div className="note">Experimental and unaudited. You sign every transaction in Phantom.</div>
  </div>);
}
