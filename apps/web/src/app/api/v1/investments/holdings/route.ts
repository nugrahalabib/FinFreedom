import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { getPortfolioSummary, checkRebalanceDrift, deriveEqualWeightTargets } from "@/lib/services/investment";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const view = new URL(req.url).searchParams.get("view");
  const summary = await getPortfolioSummary(userId);

  if (view === "allocation") return json(summary.allocation);
  if (view === "performance") {
    return json({
      totalReturn: summary.totalReturn,
      returnPercent: summary.returnPercent,
      estimatedAnnualFees: summary.estimatedAnnualFees,
    });
  }

  const targets = deriveEqualWeightTargets(summary.allocation);
  const rebalanceAlerts =
    summary.allocation.length >= 2
      ? checkRebalanceDrift(summary.allocation, targets)
      : [];
  return json({ ...summary, targets, rebalanceAlerts });
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const holding = await prisma.investmentHolding.create({
    data: { userId, ...body },
  });
  return json(holding, 201);
});
