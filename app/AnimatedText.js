"use client";
import { useEffect, useState } from "react";
export function Letters({ text, delay = 100, step = 45 }) {
  return <>{text.split("").map((c, i) => <span key={i} className="ch" style={{ animationDelay: `${delay + i * step}ms` }}>{c === " " ? "\u00a0" : c}</span>)}</>;
}
export function Words({ text, delay = 0, step = 90 }) {
  return <>{text.split(" ").map((w, i) => <span key={i} className="w" style={{ animationDelay: `${delay + i * step}ms` }}>{w}</span>)}</>;
}
export function Rotator({ words }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => x + 1), 2600); return () => clearInterval(t); }, []);
  const w = words[i % words.length];
  return <span className="rot" key={i}>{w.split("").map((c, k) => <span key={k} style={{ animationDelay: `${k * 60}ms` }}>{c}</span>)}</span>;
}
export function Reveal({ children }) {
  const [on, setOn] = useState(false);
  return <div className={`card reveal ${on ? "on" : ""}`} ref={(el) => { if (el && !el.__o) { el.__o = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.15 }); el.__o.observe(el); } }}>{children}</div>;
}
