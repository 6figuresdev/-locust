// Exit engine: constant-product approximation with fee, tranches and stress.
// LIMITATION: Solana pools are often concentrated liquidity. Replace/augment with
// executable route quotes (e.g. a Jupiter quote) for production accuracy.
export const STRESS = [
  [1, "Normal conditions"],
  [0.75, "25% liquidity loss"],
  [0.5, "50% liquidity loss"],
  [0.25, "75% liquidity loss"],
];

// Assumes arbitrage restores the pool between tranches.
export function sellProceeds({ sizeUsd, liquidityUsd, tranches = 1, fee = 0.003 }) {
  const half = liquidityUsd / 2;
  const per = sizeUsd / tranches;
  const inAmt = per * (1 - fee);
  const out = (half * inAmt) / (half + inAmt);
  return out * tranches;
}

export function grade(impact) {
  if (impact < 0.02) return "A";
  if (impact < 0.08) return "B";
  if (impact < 0.2) return "C";
  return "D";
}

export function simulate({ sizeUsd, liquidityUsd, volume24hUsd = 0, tranches = 1, fee = 0.003 }) {
  const proceeds = sellProceeds({ sizeUsd, liquidityUsd, tranches, fee });
  const impact = 1 - proceeds / sizeUsd;
  return {
    sizeUsd,
    tranches,
    liquidityUsd,
    estimatedProceedsUsd: Math.round(proceeds),
    exitCostUsd: Math.round(sizeUsd - proceeds),
    priceImpactPct: +(impact * 100).toFixed(2),
    shareOfLiquidityPct: +((sizeUsd / liquidityUsd) * 100).toFixed(2),
    daysAt5PctVolume: volume24hUsd ? +(sizeUsd / (volume24hUsd * 0.05)).toFixed(1) : null,
    exitabilityScore: Math.max(0, Math.round(100 - impact * 500)),
    grade: grade(impact),
    stress: STRESS.map(([f, label]) => {
      const p = sellProceeds({ sizeUsd, liquidityUsd: liquidityUsd * f, tranches, fee });
      return { label, liquidityFactor: f, proceedsUsd: Math.round(p), impactPct: +((1 - p / sizeUsd) * 100).toFixed(2) };
    }),
  };
}
