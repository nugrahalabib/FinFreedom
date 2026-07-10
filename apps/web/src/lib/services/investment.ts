import { prisma } from "@finfreedom/database";

export async function getPortfolioSummary(userId: string) {
  const holdings = await prisma.investmentHolding.findMany({ where: { userId } });

  const totalValue = holdings.reduce((s, h) => s + h.quantity * h.currentPrice, 0);
  const totalCost = holdings.reduce((s, h) => s + h.quantity * h.costBasis, 0);
  const totalReturn = totalValue - totalCost;
  const returnPercent = totalCost > 0 ? (totalReturn / totalCost) * 100 : 0;

  const byClass = holdings.reduce(
    (acc, h) => {
      const value = h.quantity * h.currentPrice;
      acc[h.assetClass] = (acc[h.assetClass] || 0) + value;
      return acc;
    },
    {} as Record<string, number>
  );

  const allocation = Object.entries(byClass).map(([assetClass, value]) => ({
    assetClass,
    value,
    percent: totalValue > 0 ? (value / totalValue) * 100 : 0,
  }));

  const fees = holdings.reduce((s, h) => {
    if (!h.expenseRatio) return s;
    return s + h.quantity * h.currentPrice * (h.expenseRatio / 100);
  }, 0);

  return {
    holdings: holdings.map((h) => ({
      ...h,
      marketValue: h.quantity * h.currentPrice,
      gainLoss: h.quantity * (h.currentPrice - h.costBasis),
      gainLossPercent: h.costBasis > 0 ? ((h.currentPrice - h.costBasis) / h.costBasis) * 100 : 0,
    })),
    totalValue,
    totalCost,
    totalReturn,
    returnPercent,
    allocation,
    estimatedAnnualFees: fees,
  };
}

export function deriveEqualWeightTargets(
  allocation: { assetClass: string }[]
): Record<string, number> {
  if (allocation.length === 0) return {};
  const weight = 100 / allocation.length;
  return Object.fromEntries(allocation.map((a) => [a.assetClass, weight]));
}

export function checkRebalanceDrift(
  allocation: { assetClass: string; percent: number }[],
  targets: Record<string, number>,
  threshold = 5
) {
  return allocation
    .filter((a) => {
      const target = targets[a.assetClass] || 0;
      return Math.abs(a.percent - target) > threshold;
    })
    .map((a) => ({
      assetClass: a.assetClass,
      current: a.percent,
      target: targets[a.assetClass] || 0,
      drift: a.percent - (targets[a.assetClass] || 0),
    }));
}
