"use client";
import { useEffect, useState } from "react";
import { analyze } from "../../../lib/mev";
const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
const SIZES = [10000, 100000, 1000000];
export default function Analytics() {
  const [d, setD] = useState(null); const [e, setE] = useState("");
  useEffect(() => { fetch("/api/equities").then((r) => r.json()).then((j) => j.equities?.length ? setD(j.equities) : setE("Could not load equities. Check your API key.")).catch(() => setE("Load failed")); }, []);
  const col = (p) => (p > 5 ? "dn" : p > 1.5 ? "" : "up");
  return (<>
    <div className="head"><h2>Analytics<span>Tokenized equity exit costs</span></h2></div>
    <section className="card" style={{ marginTop: 20 }}>
      <p>Modelled exit loss by position size, from live pool liquidity. The thinner the pool, the faster costs climb.</p>
      {e && <div className="note err">{e}</div>}{!d && !e && <div className="note">Loading live liquidity…</div>}
      {d && <div className="scroll"><table className="tbl"><thead><tr><th>Equity</th><th>Liquidity</th><th>24h volume</th>{SIZES.map((s) => <th key={s}>Exit {usd(s)}</th>)}</tr></thead><tbody>
        {[...d].sort((a, b) => b.liquidityUsd - a.liquidityUsd).map((x) => (<tr key={x.mint}><td><b>{x.symbol}</b></td><td>{usd(x.liquidityUsd)}</td><td>{usd(x.volume24hUsd)}</td>
          {SIZES.map((s) => { const a = analyze({ sizeUsd: s, liquidityUsd: x.liquidityUsd || 1 }); return <td key={s} className={col(a.lossPct)}>{a.lossPct}%</td>; })}</tr>))}
      </tbody></table></div>}
      <div className="note">Mints resolved by ticker. Verify against the issuer and pin them in data/equities.json.</div>
    </section></>);
}
