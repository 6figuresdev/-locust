import Link from "next/link";
import { Letters, Words, Rotator, Reveal } from "./AnimatedText";
export default function Landing() {
  return (
    <div className="wrap">
      <nav><div className="logo">LOCUST<b>.</b></div><Link className="btn ghost" href="/launch">Launch app</Link></nav>
      <section className="hero">
        <div className="tag"><Words text="The exitability intelligence protocol for tokenized equities." step={110} /></div>
        <h1 aria-label="Know your exit."><Letters text="Know your exit." /></h1>
        <div style={{ fontSize: "clamp(20px,4vw,34px)", fontWeight: 600 }}>Before you buy, simulate the <Rotator words={["slippage", "redemption", "liquidation", "exit"]} /></div>
        <p className="sub"><Words text="Tokenized stocks show a price, not an exit. Locust scores how much of your position can actually leave, at what cost and how fast, then proves it with a verifiable report." delay={900} step={60} /></p>
        <div><Link className="btn" href="/launch">Launch app →</Link></div>
      </section>
      <div className="grid3">
        <Reveal><h3>Exitability score</h3><p>One number for how cleanly a tokenized equity position can be liquidated at your size.</p></Reveal>
        <Reveal><h3>Stress testing</h3><p>Remove 25%, 50% or 75% of pool liquidity and watch your proceeds change.</p></Reveal>
        <Reveal><h3>Verifiable passport</h3><p>A timestamped exit report with a hash anyone can check, anchored on Solana.</p></Reveal>
      </div>
    </div>
  );
}
