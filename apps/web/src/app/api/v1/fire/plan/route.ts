import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { getFireProjection, runMonteCarlo, runStressTests, runWhatIf, calculateFireNumber } from "@/lib/services/fire";
import { getNetWorth } from "@/lib/services/finance";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  return json(await getFireProjection(userId));
});

export const PUT = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const fireNumber = body.fireNumber || calculateFireNumber(body.monthlyExpenses, body.withdrawalRate);

  const plan = await prisma.firePlan.upsert({
    where: { userId },
    update: { ...body, fireNumber },
    create: { userId, ...body, fireNumber },
  });

  return json(await getFireProjection(userId));
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const plan = await prisma.firePlan.findUnique({ where: { userId } });
  const nw = await getNetWorth(userId);

  const baseParams = {
    currentNetWorth: nw.total,
    monthlyContribution: (plan?.monthlyIncome || 0) - (plan?.monthlyExpenses || 0),
    monthlyExpenses: plan?.monthlyExpenses || 0,
    targetNetWorth: plan?.fireNumber || 0,
    returnRate: plan?.returnRate || 8,
    inflationRate: plan?.inflationRate || 3,
    volatility: 15,
    years: (plan?.retirementAge || 45) - (plan?.currentAge || 30),
    simulations: body.simulations || 1000,
  };

  if (body.action === "monte-carlo") {
    return json(runMonteCarlo({ ...baseParams, ...body.params }));
  }

  if (body.action === "stress-test") {
    return json(runStressTests({ ...baseParams, simulations: 500 }));
  }

  if (body.action === "what-if") {
    return json(runWhatIf(baseParams, body.changes));
  }

  return json({ error: "Unknown action" }, 400);
});
