import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { getBudgetStatus, getSafeToSpend, buildSankeyData, applyBudgetMethod } from "@/lib/services/budget";
import { IMPLEMENTED_BUDGET_METHODS } from "@/lib/constants";
import { getCashflow } from "@/lib/services/finance";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const { searchParams } = new URL(req.url);
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));
  const view = searchParams.get("view");

  if (view === "safe-to-spend") {
    return json(await getSafeToSpend(userId));
  }

  if (view === "cashflow") {
    const cashflow = await getCashflow(userId, year, month);
    const status = await getBudgetStatus(userId, year, month);
    const sankey = buildSankeyData(
      cashflow.income,
      status.categories.map((c) => ({ name: c.name, spent: c.spent, flexBucket: c.flexBucket }))
    );
    return json({ ...cashflow, sankey });
  }

  return json(await getBudgetStatus(userId, year, month));
});

export const PUT = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const { year, month, method, income, categories } = body;

  if (method && !IMPLEMENTED_BUDGET_METHODS.includes(method)) {
    return json({ error: `Metode budget "${method}" belum tersedia` }, 400);
  }

  if (method && IMPLEMENTED_BUDGET_METHODS.includes(method)) {
    let effectiveIncome = income ?? 0;
    if (effectiveIncome <= 0) {
      const cashflow = await getCashflow(userId, year, month);
      effectiveIncome = cashflow.income;
    }
    await applyBudgetMethod(userId, year, month, method, effectiveIncome);
    return json(await getBudgetStatus(userId, year, month));
  }

  const budget = await prisma.budget.upsert({
    where: { userId_year_month: { userId, year, month } },
    update: { method, income },
    create: { userId, year, month, method, income },
  });

  if (categories?.length) {
    for (const cat of categories) {
      await prisma.budgetCategory.upsert({
        where: {
          budgetId_categoryId: { budgetId: budget.id, categoryId: cat.categoryId },
        },
        update: { allocated: cat.allocated, rollover: cat.rollover ?? false },
        create: {
          budgetId: budget.id,
          categoryId: cat.categoryId,
          allocated: cat.allocated,
          rollover: cat.rollover ?? false,
        },
      });
    }
  }

  return json(await getBudgetStatus(userId, year, month));
});
