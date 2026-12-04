/** Expected market swing around the country rate-book mid estimate. */
export const ESTIMATE_MARKET_VARIANCE_PERCENT = 5;

export function marketVarianceBand(
  grandTotal: number,
  percent: number = ESTIMATE_MARKET_VARIANCE_PERCENT,
): { low: number; high: number; percent: number } {
  const factor = Math.max(0, percent) / 100;
  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    low: round2(grandTotal * (1 - factor)),
    high: round2(grandTotal * (1 + factor)),
    percent,
  };
}
