"use client";
import { useEffect, useState } from "react";
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
export default function Exits() {
  const [l, setL] = useState([]);
  useEffect(() => { try { setL(JSON.parse(localStorage.getItem("locust.exits") || "[]")); } catch {} }, []);
  return (<>
    <div className="head"><h2>Protected Exits<span>Your saved exit plans</span></h2><button className="pill" onClick={() => { localStorage.removeItem("locust.exits"); setL([]); }}>Clear</button></div>
    <section className="card" style={{ marginTop: 20 }}>
      {!l.length && <p>No exit plans yet. Press “Sell with Protection” on the dashboard to save one.</p>}
      {l.map((x, i) => (<div className="row" key={i}><span>{new Date(x.t).toLocaleString()}</span><b>{x.symbol} · {usd(x.size)} · {x.tranches} tranche(s) · guard {x.slipBps} bps · score {x.score}{x.quote != null ? " · quote " + usd(x.quote) : ""}</b></div>))}
      <div className="note">Plans are stored in this browser only. On-chain execution is not enabled in this build.</div>
    </section></>);
}
