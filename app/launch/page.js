"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { analyze } from "../../lib/mev";
import { Logo, Gauge, Spark } from "../ui";
import { Letters } from "../AnimatedText";
import Execute from "./Execute";
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
// Sample portfolio until wallet scan + live pools are wired in.
const SAMPLE = [
  { s: "NVDAx", n: "Tokenized NVIDIA", v: 10000, ch: 2.8, liq: 6000000, seed: 1.3 },
  { s: "TSLAx", n: "Tokenized Tesla", v: 7500, ch: 1.4, liq: 3200000, seed: 2.1 },
  { s: "AAPLx", n: "Tokenized Apple", v: 5200, ch: 0.9, liq: 2400000, seed: 0.7 },
];
export default function Launch() {
  const [P, setP] = useState(SAMPLE); const [live, setLive] = useState(false); const [msg, setMsg] = useState(""); const [owner, setOwner] = useState(""); const [sel, setSel] = useState(0); const [size, setSize] = useState(SAMPLE[0].v); const [tr, setTr] = useState(1);
  const [wallet, setWallet] = useState(""); const [src, setSrc] = useState("sample"); const [q, setQ] = useState(null); const [qb, setQb] = useState(false); const [plan, setPlan] = useState(false); const [addr, setAddr] = useState("");
  const p = P[sel]; const a = useMemo(() => analyze({ sizeUsd: size, liquidityUsd: p.liq, tranches: tr }), [size, tr, p]);
  const pick = (i) => { setSel(i); setSize(Math.round(P[i].v)); setTr(1); setPlan(false); setQ(null); };
  async function scan(o) {
    setMsg("Scanning wallet…"); const res = await fetch("/api/wallet?owner=" + o); const j = await res.json();
    if (!res.ok) return setMsg(j.error || "Scan failed"); if (!j.holdings.length) return setMsg("No priced tokens found in this wallet.");
    setP(j.holdings.map((h) => ({ s: h.symbol, n: h.name, v: h.valueUsd, ch: null, liq: h.liquidityUsd, seed: 1, mint: h.mint }))); setLive(true); setSrc("wallet"); setSel(0); setSize(Math.round(j.holdings[0].valueUsd)); setTr(1); setMsg("");
  }
  async function loadEq() {
    setMsg("Loading tokenized equities…"); const res = await fetch("/api/equities"); const j = await res.json();
    if (!j.equities?.length) return setMsg("Could not resolve equities. Check your API key.");
    setP(j.equities.map((h) => ({ s: h.symbol, n: h.name, v: 10000, ch: null, liq: h.liquidityUsd, seed: 1, mint: h.mint }))); setLive(true); setSrc("equities"); setSel(0); setSize(10000); setTr(1); setMsg("Sample $10,000 position per equity · verify mints before trusting.");
  }
  function save() {
    setPlan(true);
    try { const l = JSON.parse(localStorage.getItem("locust.exits") || "[]"); l.unshift({ t: new Date().toISOString(), symbol: p.s, size, tranches: Math.max(tr, a.advised), slipBps: a.slipBps, score: a.score, lossPct: a.lossPct, quote: q?.quotedProceedsUsd ?? null }); localStorage.setItem("locust.exits", JSON.stringify(l.slice(0, 50))); } catch {}
  }
  async function quote() {
    setQb(true); setQ(null); const res = await fetch(`/api/quote?mint=${p.mint}&sizeUsd=${size}&slippageBps=${(() => { try { return JSON.parse(localStorage.getItem("locust.settings") || "{}").slippageBps || 50; } catch { return 50; } })()}`); const j = await res.json(); setQ(res.ok ? j : { error: j.error || "Quote failed" }); setQb(false);
  }
  async function connect() { const ph = window.phantom?.solana; if (!ph) return window.open("https://phantom.app", "_blank"); const r = await ph.connect(); const k = r.publicKey.toString(); setAddr(k.slice(0, 4) + "…" + k.slice(-4)); setOwner(k); setWallet(k); scan(k); }
  return (
    <>
        <div className="head">
          <h2><Letters text="Know your exit." step={30} /><span><Letters text="Protect your execution." delay={600} step={25} /></span></h2>
          <button className="pill" onClick={connect}>{addr || "Connect wallet"}</button>
        </div>
        <div className="main">
          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between" }}><h3>Your Portfolio</h3><span style={{ color: "var(--mut)", fontSize: 13 }}>{live ? "Live data" : "Sample data"}</span></div>
            {P.map((x, i) => (
              <div key={x.s} className={"pos" + (i === sel ? " sel" : "")} onClick={() => pick(i)}>
                <div className="ic">{x.s[0]}</div><div><b>{x.s}</b><small>{x.n}</small></div>
                <div style={{ textAlign: "right" }}><b>{usd(x.v)}</b>{x.ch != null ? <small className="up">+{x.ch}%</small> : <small>Liq {usd(x.liq)}</small>}</div>{x.ch != null && <Spark seed={x.seed} />}
              </div>))}
            <p style={{ marginTop: 14 }}><button className="pill" onClick={loadEq}>Load tokenized equities (live)</button></p>
            <label>Wallet address (or connect Phantom)</label><div style={{ display: "flex", gap: 8 }}><input value={owner} onChange={(e) => setOwner(e.target.value.trim())} placeholder="Solana address" /><button className="pill" onClick={() => owner && scan(owner)}>Scan</button></div>{msg && <div className="note">{msg}</div>}
            <label>Position size to exit (USD)</label><input type="number" min="100" value={size} onChange={(e) => setSize(Math.max(100, +e.target.value))} />
            <label>Tranches</label><input type="number" min="1" max="20" value={tr} onChange={(e) => setTr(Math.max(1, Math.min(20, +e.target.value)))} />
          </section>
          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between" }}><h3>Protected Exit Analysis · {p.s}</h3><span className="badge">Modelled</span></div>
            <div className="an">
              <div style={{ textAlign: "center" }}><Gauge score={a.score} /><div>Exitability Score</div><span className="badge">{a.label}</span></div>
              <div>
                <div className="row"><span>Estimated execution loss</span><b>{a.lossPct}%</b></div>
                <div className="row"><span>MEV exposure</span><b className={a.mevLevel === "Low" ? "up" : "dn"}>{a.mevLevel}</b></div>
                <div className="row"><span>Liquidity status</span><b className={a.liq === "Healthy" ? "up" : "dn"}>{a.liq}</b></div>
                <div className="row"><span>Price impact</span><b>{a.impactPct}%</b></div>
              </div>
            </div>
            <div className="verdict">{a.verdict}</div>
            <div style={{ marginTop: 14 }}>
              <button className="pill" disabled={!p.mint || qb} onClick={quote} title={p.mint ? "" : "Load live data first"}>{qb ? "Quoting…" : "Get live route quote"}</button>
              {!p.mint && <span className="note"> Load live data to enable</span>}
              {q?.error && <div className="note err">{q.error}</div>}
              {q?.source && <div className="plan"><b>Jupiter route quote:</b> selling {usd(size)} returns <b>{usd(q.quotedProceedsUsd)}</b> ({q.lossPct <= 0 ? Math.abs(q.lossPct) + "% above reference price" : "loss " + q.lossPct + "% vs reference price"}) · {q.hops} hop(s) via {q.venues.join(", ") || "n/a"} · modelled loss was {a.lossPct}%.<div className="note">Executable quote at this moment, 50 bps slippage. Reference price from CoinGecko.</div></div>}
            </div>
          </section>
        </div>
        <div className="bottom">
          <section className="card"><h3>Three Layers of Protection</h3>
            <div className="layers">
              <div><div className="num">1</div><b>Exitability Intelligence</b><p>Analyze liquidity, price impact and slippage.</p></div>
              <div><div className="num">2</div><b>MEV Defense Layer</b><p>Detect sandwich exposure, guard slippage, route privately.</p></div>
              <div><div className="num">3</div><b>Intelligent Exit Engine</b><p>Optimize and execute your sell with confidence.</p></div>
            </div></section>
          <section className="card"><h3>Execute Protected Exit</h3><p>Sell with confidence, backed by LOCUST.</p>
            <p style={{ marginTop: 14 }}><button className="btn big" onClick={save}>⚡ Sell with Protection →</button></p>
            <div className="checks"><span><i>✓</i> Slippage Guard</span><span><i>✓</i> MEV Shield</span><span><i>✓</i> Verified Report</span></div>
            {plan && <div className="plan"><b>Execution plan</b><br />Sell {usd(size)} of {p.s} in <b>{Math.max(tr, a.advised)}</b> tranche(s) · slippage guard <b>{a.slipBps} bps</b> · best route at quote time · private bundle submission with tip · hash-anchored report.{wallet && src === "wallet" && owner === wallet && p.mint ? <Execute key={p.mint + size + tr} p={p} amountUsd={size / Math.max(tr, a.advised)} wallet={wallet} /> : <div className="note">To execute: connect Phantom, scan your wallet and pick a token you hold. Experimental.</div>}</div>}
          </section>
        </div>
        <div className="foot glass"><span>LOCUST · Real-time protection for tokenized equities on Solana</span><span>Data: {live ? "live (CoinGecko / GeckoTerminal)" : "sample"} · MEV figures are modelled estimates</span></div>
      </>
  );
}
