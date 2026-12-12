// Modelled exit analysis: price impact, MEV exposure (heuristic estimate) and protection plan.
// A sandwich on a tiny trade can't cover the attacker's fees and tip, so small positions rate Low.
// MEV numbers are MODELLED ESTIMATES, not measurements. Replace with route quotes + bundle simulation.
export function analyze({ sizeUsd, liquidityUsd, tranches = 1, fee = 0.0025 }) {
  const per = sizeUsd / tranches, half = liquidityUsd / 2;
  const impact = per / (half + per);
  const exposed = 0.5 * Math.min(0.01, impact * 3); // unprotected tx at a typical 1% public slippage
  const protectedMev = exposed * 0.1;                // private bundle + tight slippage guard
  const mevBps = exposed * 1e4;
  const mevLevel = exposed * sizeUsd < 5 || mevBps < 10 ? "Low" : mevBps < 40 ? "Medium" : "High";
  const loss = impact + fee + protectedMev;
  const score = Math.max(0, Math.round(100 - impact * 400 - (mevLevel === "Medium" ? 5 : mevLevel === "High" ? 12 : 0)));
  const slipBps = Math.ceil(impact * 1e4 * 1.5 + 10);
  const liq = sizeUsd / liquidityUsd < 0.02 ? "Healthy" : sizeUsd / liquidityUsd < 0.08 ? "Thin" : "Stressed";
  const advised = impact > 0.01 ? Math.min(20, Math.ceil(impact / 0.005)) : 1;
  const label = score >= 85 ? "Excellent" : score >= 65 ? "Good" : score >= 40 ? "Fair" : "Poor";
  const verdict = score >= 85
    ? "Your position can be exited safely with minimal risk. LOCUST will apply MEV protection during execution."
    : `Exit costs are elevated at this size. LOCUST recommends splitting into ${advised} tranches with MEV protection.`;
  return { score, label, verdict, lossPct: +(loss * 100).toFixed(2), impactPct: +(impact * 100).toFixed(2), mevLevel, liq, slipBps, advised, lossUsd: Math.round(loss * sizeUsd) };
}
