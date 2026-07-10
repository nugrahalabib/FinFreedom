import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { getNetWorth, getCashflow } from "@/lib/services/finance";
import { getSafeToSpend } from "@/lib/services/budget";
import { getFireProjection } from "@/lib/services/fire";
import { detectAnomalies } from "@/lib/services/reports";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [netWorth, cashflow, safeToSpend, fire, recentTx, anomalies] = await Promise.all([
    getNetWorth(userId),
    getCashflow(userId, year, month),
    getSafeToSpend(userId),
    getFireProjection(userId),
    prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 10,
      include: { category: true, account: true },
    }),
    detectAnomalies(userId),
  ]);

  return json({
    netWorth,
    cashflow,
    safeToSpend,
    fire: fire
      ? { progress: fire.progress, estimatedFIYear: fire.estimatedFIYear, fireNumber: fire.fireNumber }
      : null,
    recentTransactions: recentTx,
    insights: anomalies.slice(0, 3),
  });
});
