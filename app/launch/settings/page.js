"use client";
import { useEffect, useState } from "react";
export default function Settings() {
  const [s, setS] = useState({ slippageBps: 50 }); const [ok, setOk] = useState(false);
  useEffect(() => { try { setS((x) => ({ ...x, ...JSON.parse(localStorage.getItem("locust.settings") || "{}") })); } catch {} }, []);
  const save = () => { localStorage.setItem("locust.settings", JSON.stringify(s)); setOk(true); setTimeout(() => setOk(false), 1800); };
  return (<>
    <div className="head"><h2>Settings<span>Execution preferences</span></h2></div>
    <section className="card" style={{ marginTop: 20, maxWidth: 520 }}>
      <label>Slippage tolerance for route quotes (bps)</label>
      <input type="number" min="1" max="500" value={s.slippageBps} onChange={(e) => setS({ ...s, slippageBps: Math.max(1, Math.min(500, +e.target.value)) })} />
      <p style={{ marginTop: 16 }}><button className="btn" onClick={save}>{ok ? "Saved ✓" : "Save settings"}</button></p>
      <div className="note">100 bps = 1%. Stored in this browser only.</div>
    </section></>);
}
