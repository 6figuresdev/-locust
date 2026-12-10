"use client";
import { useState } from "react";
import Link from "next/link";
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
export default function Launch() {
  const [mint, setMint] = useState(""); const [size, setSize] = useState(400000); const [tr, setTr] = useState(1);
  const [r, setR] = useState(null); const [err, setErr] = useState(""); const [pp, setPp] = useState(null); const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true); setErr(""); setPp(null);
    const q = new URLSearchParams({ sizeUsd: size, tranches: tr }); if (mint.trim()) q.set("mint", mint.trim());
    const res = await fetch("/api/exit?" + q); const j = await res.json();
    if (!res.ok) setErr(j.error || "Failed"); else setR(j); setBusy(false);
  }
  async function passport() {
    const res = await fetch("/api/passport", { method: "POST", body: JSON.stringify(r) }); setPp(await res.json());
  }
  return (
    <div className="wrap">
      <nav><Link className="logo" href="/">LOCUST<b>.</b></Link><Link className="btn ghost" href="/">Home</Link></nav>
      <h2>Exitability simulator</h2>
      <div className="panel">
        <div className="card">
          <label>Solana token mint (empty = demo data)</label><input type="text" value={mint} onChange={(e) => setMint(e.target.value)} placeholder="mint address" />
          <label>Position size (USD)</label><input type="number" value={size} onChange={(e) => setSize(+e.target.value)} />
          <label>Tranches</label><input type="number" min="1" max="50" value={tr} onChange={(e) => setTr(+e.target.value)} />
          <p><button className="btn" onClick={run} disabled={busy}>{busy ? "Simulating…" : "Simulate exit"}</button></p>
          {err && <div className="err">{err}</div>}
        </div>
        <div className="card">
          {!r ? <p style={{ color: "var(--mut)" }}>Run a simulation to see your exit.</p> : <>
            <div style={{ color: "var(--mut)" }}>You would receive</div><div className="big">{usd(r.estimatedProceedsUsd)}</div>
            <div className="row"><span>Exitability score</span><b>{r.exitabilityScore} · grade {r.grade}</b></div>
            <div className="row"><span>Price impact</span><b>{r.priceImpactPct}%</b></div>
            <div className="row"><span>Exit cost</span><b>{usd(r.exitCostUsd)}</b></div>
            <div className="row"><span>Share of pool</span><b>{r.shareOfLiquidityPct}%</b></div>
            <div className="row"><span>Source / confidence</span><b>{r.source} · {r.confidence}</b></div>
            <h3>Liquidity stress test</h3>
            {r.stress.map((s) => <div className="row" key={s.label}><span>{s.label}</span><b>{usd(s.proceedsUsd)} (−{s.impactPct}%)</b></div>)}
            <p><button className="btn ghost" onClick={passport}>Generate passport</button></p>
            {pp && <pre>{JSON.stringify(pp.report, null, 1)}{"\n\nSHA-256: " + pp.sha256 + "\nAnchor: " + pp.anchor}</pre>}
          </>}
        </div>
      </div>
    </div>
  );
}
