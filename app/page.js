import Link from "next/link";
import { Letters, Words, Rotator, Reveal } from "./AnimatedText";
import { Logo, Gauge } from "./ui";
export default function Landing() {
  return (
    <div className="wrap">
      <nav className="top"><div className="brand"><Logo />LOCUST</div><Link className="btn ghost" href="/launch">Launch app</Link></nav>
      <section className="hero">
        <div>
          <div className="tag"><Words text="Exitability Intelligence & MEV Protection Protocol" step={90} /></div>
          <h1 aria-label="Know your exit. Protect your execution."><Letters text="Know your exit." /><span className="g"><Letters text="Protect your execution." delay={800} step={35} /></span></h1>
          <p className="sub"><Words text="LOCUST is a Solana-native protocol for tokenized equities. It shows whether you can exit a position safely, then protects the sell from MEV, slippage and thin liquidity." delay={1500} step={45} /></p>
          <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 22 }}>Before you sell, understand the <Rotator words={["price impact", "slippage", "MEV exposure", "liquidity"]} /></div>
          <div className="cta"><Link className="btn" href="/launch">Launch app →</Link><a className="btn ghost" href="#how">How it works</a></div>
        </div>
        <div className="glass card" style={{ textAlign: "center" }}>
          <div style={{ color: "var(--mut)", marginBottom: 4 }}>Protected Exit Analysis · illustrative</div>
          <Gauge score={94} /><div><span className="badge">Excellent</span></div>
          <div style={{ marginTop: 14, textAlign: "left" }}>
            <div className="row"><span>Price impact</span><b>0.29%</b></div><div className="row"><span>MEV exposure</span><b className="up">Low</b></div><div className="row"><span>Liquidity status</span><b className="up">Healthy</b></div>
          </div>
        </div>
      </section>
      <section className="stat">
        <div className="card reveal on"><b>$0 → exit</b><p>Tokenized stocks show a price. They don't show whether you can sell at it.</p></div>
        <div className="card reveal on"><b>Position-sized</b><p>Every analysis is run at your size, not the headline price.</p></div>
        <div className="card reveal on"><b>Verifiable</b><p>Every exit gets a hash-anchored report on Solana.</p></div>
      </section>
      <h2 id="how" style={{ fontSize: 34, margin: "40px 0 0" }}>Three layers of protection</h2>
      <div className="grid3">
        <Reveal><div className="num">1</div><h3>Exitability Intelligence</h3><p>Analyze pool liquidity, price impact and slippage for your exact position size, with stress tests at 25%, 50% and 75% liquidity loss.</p></Reveal>
        <Reveal><div className="num">2</div><h3>MEV Defense Layer</h3><p>Estimate sandwich exposure, set a tight slippage guard and route the sell privately instead of through the public mempool.</p></Reveal>
        <Reveal><div className="num">3</div><h3>Intelligent Exit Engine</h3><p>Split large exits into tranches, pick the best route and produce a verifiable execution report.</p></Reveal>
      </div>
      <div className="glass card" style={{ textAlign: "center", margin: "30px 0" }}><h2 style={{ marginTop: 0 }}>Know your exit before you need it.</h2><Link className="btn" href="/launch">Launch app →</Link></div>
      <div className="foot glass"><span>LOCUST · Real-time protection for tokenized equities on Solana</span><span>CoinGecko Long Tail Hackathon</span></div>
    </div>
  );
}
