import { prisma } from "@finfreedom/database";

export interface DebtItem {
  name: string;
  balance: number;
  interestRate: number;
  minimumPayment: number;
}

export interface DebtPayoffResult {
  strategy: "snowball" | "avalanche";
  totalInterest: number;
  monthsToPayoff: number;
  schedule: { month: number; payment: number; remaining: number }[];
}

export function simulateDebtPayoff(
  debts: DebtItem[],
  extraPayment: number,
  strategy: "snowball" | "avalanche"
): DebtPayoffResult {
  const sorted = [...debts].sort((a, b) =>
    strategy === "snowball" ? a.balance - b.balance : b.interestRate - a.interestRate
  );

  const balances = sorted.map((d) => d.balance);
  const schedule: DebtPayoffResult["schedule"] = [];
  let totalInterest = 0;
  let month = 0;
  const maxMonths = 600;

  while (balances.some((b) => b > 0) && month < maxMonths) {
    month++;
    let available = extraPayment;

    for (let i = 0; i < sorted.length; i++) {
      if (balances[i] <= 0) continue;
      const interest = balances[i] * (sorted[i].interestRate / 100 / 12);
      totalInterest += interest;
      balances[i] += interest;

      const payment = Math.min(sorted[i].minimumPayment + (i === 0 ? available : 0), balances[i]);
      balances[i] -= payment;
      if (i === 0) available = Math.max(0, available - (payment - sorted[i].minimumPayment));
    }

    const remaining = balances.reduce((s, b) => s + Math.max(0, b), 0);
    schedule.push({ month, payment: sorted.reduce((s, d) => s + d.minimumPayment, 0) + extraPayment, remaining });
  }

  return { strategy, totalInterest, monthsToPayoff: month, schedule: schedule.slice(0, 120) };
}

export async function fetchUserDebts(userId: string): Promise<DebtItem[]> {
  const [debtGoals, loanAccounts] = await Promise.all([
    prisma.goal.findMany({
      where: { userId, type: "DEBT", status: "ACTIVE" },
    }),
    prisma.account.findMany({
      where: {
        userId,
        isArchived: false,
        type: { in: ["LOAN", "CREDIT_CARD", "LIABILITY"] },
      },
    }),
  ]);

  const linkedAccountIds = new Set(debtGoals.map((g) => g.accountId).filter(Boolean));

  const fromGoals = debtGoals.map((g) => {
    const balance = Math.max(0, g.targetAmount - g.currentAmount);
    return {
      name: g.name,
      balance,
      interestRate: g.interestRate ?? 12,
      minimumPayment: g.minimumPayment ?? Math.max(50_000, balance * 0.05),
    };
  });

  const fromAccounts = loanAccounts
    .filter((a) => !linkedAccountIds.has(a.id))
    .map((a) => {
      const balance = Math.abs(a.balance);
      return {
        name: a.name,
        balance,
        interestRate: 12,
        minimumPayment: Math.max(50_000, balance * 0.05),
      };
    });

  return [...fromGoals, ...fromAccounts].filter((d) => d.balance > 0);
}

type CategoryRow = {
  id: string;
  name: string;
  flexBucket: string | null;
};

function distributeBucket(
  categories: CategoryRow[],
  total: number,
  avgMap: Map<string | null, number>
): Map<string, number> {
  const result = new Map<string, number>();
  if (total <= 0 || categories.length === 0) return result;

  const weights = categories.map((c) => Math.max(avgMap.get(c.id) || 0, 1));
  const weightSum = weights.reduce((s, w) => s + w, 0);

  categories.forEach((c, i) => {
    result.set(c.id, Math.round((total * weights[i]) / weightSum));
  });
  return result;
}

/** Compute category allocations based on budget method and real income. */
export function computeAllocationsForMethod(
  method: string,
  income: number,
  categories: CategoryRow[],
  avgMap: Map<string | null, number>
): Map<string, number> {
  const result = new Map<string, number>();
  if (income <= 0) return result;

  const fixed = categories.filter((c) => c.flexBucket === "FIXED");
  const flexible = categories.filter((c) => c.flexBucket === "FLEXIBLE" || !c.flexBucket);
  const savings = categories.filter(
    (c) => c.name === "Tabungan" || c.flexBucket === "NON_MONTHLY"
  );
  const other = categories.filter(
    (c) => !fixed.includes(c) && !flexible.includes(c) && !savings.includes(c)
  );

  if (method === "PERCENTAGE") {
    for (const [id, amt] of distributeBucket(fixed, income * 0.5, avgMap)) result.set(id, amt);
    for (const [id, amt] of distributeBucket(flexible, income * 0.3, avgMap)) result.set(id, amt);
    for (const [id, amt] of distributeBucket(savings, income * 0.2, avgMap)) result.set(id, amt);
    return result;
  }

  if (method === "ZERO_BASED") {
    const all = [...fixed, ...flexible, ...savings, ...other];
    for (const [id, amt] of distributeBucket(all, income, avgMap)) result.set(id, amt);
    return result;
  }

  // FLEX and ENVELOPE: use historical averages, scale to income if over
  for (const cat of categories) {
    result.set(cat.id, Math.round(avgMap.get(cat.id) || 0));
  }
  const total = [...result.values()].reduce((s, v) => s + v, 0);
  if (total > income && total > 0) {
    const scale = income / total;
    for (const [id, amt] of result) result.set(id, Math.round(amt * scale));
  }
  return result;
}

export async function applyBudgetMethod(
  userId: string,
  year: number,
  month: number,
  method: string,
  income: number
) {
  const historyStart = new Date(year, month - 4, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59);

  const [categories, spentHistory] = await Promise.all([
    prisma.category.findMany({ where: { userId, isIncome: false, isHidden: false } }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: {
        userId,
        type: "EXPENSE",
        status: "CLEARED",
        date: { gte: historyStart, lte: monthEnd },
        categoryId: { not: null },
      },
      _sum: { amount: true },
    }),
  ]);

  const avgMap = new Map(
    spentHistory.map((s) => [s.categoryId, (s._sum.amount || 0) / 3])
  );

  const allocations = computeAllocationsForMethod(method, income, categories, avgMap);

  const budget = await prisma.budget.upsert({
    where: { userId_year_month: { userId, year, month } },
    update: { method: method as "FLEX", income },
    create: { userId, year, month, method: method as "FLEX", income },
  });

  for (const cat of categories) {
    const allocated = allocations.get(cat.id) || 0;
    await prisma.budgetCategory.upsert({
      where: { budgetId_categoryId: { budgetId: budget.id, categoryId: cat.id } },
      update: {
        allocated,
        rollover: method === "ENVELOPE",
      },
      create: {
        budgetId: budget.id,
        categoryId: cat.id,
        allocated,
        rollover: method === "ENVELOPE",
      },
    });
  }

  return budget;
}

export async function ensureBudgetFromHistory(userId: string, year: number, month: number) {
  const existing = await prisma.budget.findUnique({
    where: { userId_year_month: { userId, year, month } },
  });
  if (existing) return;

  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0, 23, 59, 59);
  const historyStart = new Date(year, month - 4, 1);

  const [incomeAgg, categories, spentHistory] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId,
        type: "INCOME",
        status: "CLEARED",
        date: { gte: monthStart, lte: monthEnd },
      },
      _sum: { amount: true },
    }),
    prisma.category.findMany({
      where: { userId, isIncome: false, isHidden: false },
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: {
        userId,
        type: "EXPENSE",
        status: "CLEARED",
        date: { gte: historyStart, lte: monthEnd },
        categoryId: { not: null },
      },
      _sum: { amount: true },
    }),
  ]);

  const income = incomeAgg._sum.amount || 0;
  if (income <= 0 || categories.length === 0) return;

  const avgMap = new Map(
    spentHistory.map((s) => [s.categoryId, (s._sum.amount || 0) / 3])
  );

  const budget = await prisma.budget.create({
    data: { userId, year, month, method: "FLEX", income },
  });

  for (const cat of categories) {
    const allocated = Math.round(avgMap.get(cat.id) || 0);
    if (allocated > 0) {
      await prisma.budgetCategory.create({
        data: { budgetId: budget.id, categoryId: cat.id, allocated },
      });
    }
  }
}

export async function getBudgetStatus(userId: string, year: number, month: number) {
  await ensureBudgetFromHistory(userId, year, month);

  const budget = await prisma.budget.findUnique({
    where: { userId_year_month: { userId, year, month } },
    include: { categories: { include: { category: true } } },
  });

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const spent = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "EXPENSE",
      status: "CLEARED",
      date: { gte: start, lte: end },
      categoryId: { not: null },
    },
    _sum: { amount: true },
  });

  const spentMap = new Map(spent.map((s) => [s.categoryId, s._sum.amount || 0]));

  if (!budget) {
    const categories = await prisma.category.findMany({
      where: { userId, isIncome: false, isHidden: false },
    });
    return {
      year,
      month,
      method: "FLEX" as const,
      income: 0,
      categories: categories.map((c) => ({
        categoryId: c.id,
        name: c.name,
        icon: c.icon,
        flexBucket: c.flexBucket,
        allocated: 0,
        spent: spentMap.get(c.id) || 0,
        remaining: -(spentMap.get(c.id) || 0),
        percentUsed: 0,
      })),
      totalAllocated: 0,
      totalSpent: [...spentMap.values()].reduce((s, v) => s + v, 0),
      unallocated: 0,
    };
  }

  const categories = budget.categories.map((bc) => {
    const spentAmount = spentMap.get(bc.categoryId) || 0;
    return {
      categoryId: bc.categoryId,
      name: bc.category.name,
      icon: bc.category.icon,
      flexBucket: bc.category.flexBucket,
      allocated: bc.allocated,
      spent: spentAmount,
      remaining: bc.allocated - spentAmount,
      percentUsed: bc.allocated > 0 ? (spentAmount / bc.allocated) * 100 : 0,
      rollover: bc.rollover,
    };
  });

  return {
    year,
    month,
    method: budget.method,
    income: budget.income,
    categories,
    totalAllocated: categories.reduce((s, c) => s + c.allocated, 0),
    totalSpent: categories.reduce((s, c) => s + c.spent, 0),
    unallocated: budget.income - categories.reduce((s, c) => s + c.allocated, 0),
  };
}

export async function getSafeToSpend(userId: string) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const status = await getBudgetStatus(userId, year, month);

  const flexible = status.categories.filter((c) => c.flexBucket === "FLEXIBLE");
  const flexibleRemaining = flexible.reduce((s, c) => s + c.remaining, 0);

  const daysInMonth = new Date(year, month, 0).getDate();
  const daysRemaining = daysInMonth - now.getDate() + 1;

  return {
    safeToSpend: Math.max(0, flexibleRemaining),
    dailyBudget: daysRemaining > 0 ? Math.max(0, flexibleRemaining / daysRemaining) : 0,
    daysRemaining,
  };
}

export function buildSankeyData(
  income: number,
  categories: { name: string; spent: number; flexBucket?: string | null }[]
) {
  const nodes = [{ name: "Pendapatan" }, ...categories.map((c) => ({ name: c.name })), { name: "Tabungan" }];
  const savings = Math.max(0, income - categories.reduce((s, c) => s + c.spent, 0));
  const links = categories
    .filter((c) => c.spent > 0)
    .map((c) => ({ source: 0, target: nodes.findIndex((n) => n.name === c.name), value: c.spent }));

  if (savings > 0) {
    links.push({ source: 0, target: nodes.length - 1, value: savings });
  }

  return { nodes, links, savings };
}
