/**
 * Quarter-Kelly Criterion for Kalshi binary markets.
 * Returns positive fraction for YES edge, negative for NO edge, 0 for no edge.
 * Capped at maxFraction (default 0.25 = 25% of bankroll, already quarter-Kelly).
 */
export function kellyFraction(
  estimatedProbability: number,
  marketPrice: number,
  maxFraction = 0.25
): number {
  if (estimatedProbability <= 0 || marketPrice <= 0 || marketPrice >= 1) return 0;

  // YES side: buy YES at marketPrice, win (1 - marketPrice) per contract
  const yesOdds = (1 - marketPrice) / marketPrice;
  const yesFull = (yesOdds * estimatedProbability - (1 - estimatedProbability)) / yesOdds;

  // NO side: buy NO at (1 - marketPrice), win marketPrice per contract
  const noPrice = 1 - marketPrice;
  const noOdds = marketPrice / noPrice;
  const noEstP = 1 - estimatedProbability;
  const noFull = (noOdds * noEstP - (1 - noEstP)) / noOdds;

  const quarterYes = yesFull * 0.25;
  const quarterNo = noFull * 0.25;

  if (quarterYes > 0 && quarterYes >= quarterNo) {
    return Math.min(quarterYes, maxFraction);
  }
  if (quarterNo > 0) {
    return -Math.min(quarterNo, maxFraction);
  }
  return 0;
}
