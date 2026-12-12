export function Logo({ size = 28 }) {
  return (<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden><path d="M2 20c6-1 10-5 12-12 1 5 4 9 9 10-4 1-6 4-7 8-3-3-8-5-14-6z" fill="#22e07a"/><path d="M18 9c3-3 7-4 12-3-2 3-5 5-9 6z" fill="#7dffb4" opacity=".7"/></svg>);
}
export function Gauge({ score }) {
  const L = 219.9, off = L * (1 - score / 100);
  return (<svg viewBox="0 0 160 100" className="gauge" key={score}>
    <path d="M10 85A70 70 0 0 1 150 85" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="12" strokeLinecap="round"/>
    <path d="M10 85A70 70 0 0 1 150 85" fill="none" stroke="url(#g)" strokeWidth="12" strokeLinecap="round" strokeDasharray={L} style={{ strokeDashoffset: off, "--full": L }} className="arc"/>
    <defs><linearGradient id="g"><stop offset="0" stopColor="#12b866"/><stop offset="1" stopColor="#8dffbe"/></linearGradient></defs>
    <text x="80" y="68" textAnchor="middle" fontSize="34" fontWeight="800" fill="currentColor">{score}<tspan fontSize="14" fill="#8b9b95">/100</tspan></text>
  </svg>);
}
export function Spark({ up = true, seed = 1 }) {
  const pts = Array.from({ length: 12 }, (_, i) => 20 - (up ? i * 1.1 : -i * 0.6) + Math.sin(i * seed) * 4);
  return (<svg viewBox="0 0 110 36" width="96" height="32" aria-hidden><polyline fill="none" strokeWidth="2" stroke={up ? "#22e07a" : "#ff5d6c"} points={pts.map((y, i) => `${i * 10},${y}`).join(" ")}/></svg>);
}
