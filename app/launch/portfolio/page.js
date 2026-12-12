"use client";
import { useState } from "react";
import { analyze } from "../../../lib/mev";
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
export default function Portfolio() {
  const [o, setO] = useState(""); const [h, setH] = useState(null); const [m, setM] = useState("");
  async function scan() {
    setM("Scanning wallet…"); setH(null); const r = await fetch("/api/wallet?owner=" + o); const j = await r.json();
    if (!r.ok) return setM(j.error || "Scan failed"); setM(j.holdings.length ? "" : "No priced tokens found."); setH(j.holdings);
  }
  return (<>
    <div className="head"><h2>My Portfolio<span>Exitability by holding</span></h2></div>
    <section className="card" style={{ marginTop: 20 }}>
      <label>Solana wallet address</label>
      <div style={{ display: "flex", gap: 8 }}><input value={o} onChange={(e) => setO(e.target.value.trim())} placeholder="Wallet address" /><button className="btn" style={{ padding: "10px 22px" }} onClick={() => o && scan()}>Scan</button></div>
      {m && <div className="note">{m}</div>}
      {h?.length > 0 && <div className="scroll"><table className="tbl"><thead><tr><th>Token</th><th>Value</th><th>Liquidity</th><th>Score</th><th>Exit loss</th><th>MEV</th></tr></thead><tbody>
        {h.map((x) => { const a = analyze({ sizeUsd: x.valueUsd, liquidityUsd: x.liquidityUsd || 1 }); return (
          <tr key={x.mint}><td><b>{x.symbol}</b></td><td>{usd(x.valueUsd)}</td><td>{usd(x.liquidityUsd)}</td><td>{a.score} · {a.label}</td><td>{a.lossPct}%</td><td className={a.mevLevel === "Low" ? "up" : "dn"}>{a.mevLevel}</td></tr>); })}
      </tbody></table></div>}
      <div className="note">Liquidity = three deepest pools. Modelled estimates; use the dashboard for a live route quote.</div>
    </section></>);
}
