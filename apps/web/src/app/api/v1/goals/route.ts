import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { simulateDebtPayoff, fetchUserDebts } from "@/lib/services/budget";
import { getCashflow } from "@/lib/services/finance";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const view = new URL(req.url).searchParams.get("view");

  if (view === "debts") {
    const debts = await fetchUserDebts(userId);
    const now = new Date();
    const cashflow = await getCashflow(userId, now.getFullYear(), now.getMonth() + 1);
    const suggestedExtraPayment = Math.max(0, Math.round(cashflow.net * 0.2));
    return json({ debts, suggestedExtraPayment });
  }

  const goals = await prisma.goal.findMany({
    where: { userId },
    include: { contributions: { orderBy: { date: "desc" }, take: 5 } },
    orderBy: { createdAt: "desc" },
  });
  return json(goals);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();

  if (body.action === "debt-simulator") {
    let debts = body.debts as Parameters<typeof simulateDebtPayoff>[0] | undefined;
    if (!debts?.length) {
      debts = await fetchUserDebts(userId);
    }
    if (debts.length === 0) {
      return json({ error: "Tidak ada utang aktif", snowball: null, avalanche: null }, 400);
    }

    const extraPayment = body.extraPayment ?? 0;
    const snowball = simulateDebtPayoff(debts, extraPayment, "snowball");
    const avalanche = simulateDebtPayoff(debts, extraPayment, "avalanche");
    return json({ debts, extraPayment, snowball, avalanche });
  }

  const goal = await prisma.goal.create({
    data: {
      userId,
      name: body.name,
      type: body.type,
      targetAmount: body.targetAmount,
      currentAmount: body.currentAmount || 0,
      targetDate: body.targetDate ? new Date(body.targetDate) : null,
      interestRate: body.interestRate,
      minimumPayment: body.minimumPayment,
      accountId: body.accountId,
      color: body.color,
      icon: body.icon,
    },
  });
  return json(goal, 201);
});
