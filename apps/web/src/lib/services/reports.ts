import { prisma } from "@finfreedom/database";
import { getCashflow } from "./finance";

export async function getExpenseBreakdown(userId: string, year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const grouped = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "EXPENSE",
      status: "CLEARED",
      date: { gte: start, lte: end },
      categoryId: { not: null },
    },
    _sum: { amount: true },
    _count: true,
  });

  const categories = await prisma.category.findMany({ where: { userId } });
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const total = grouped.reduce((s, g) => s + (g._sum.amount || 0), 0);

  return grouped
    .map((g) => {
      const cat = catMap.get(g.categoryId!);
      return {
        categoryId: g.categoryId,
        name: cat?.name || "Unknown",
        icon: cat?.icon,
        amount: g._sum.amount || 0,
        count: g._count,
        percent: total > 0 ? ((g._sum.amount || 0) / total) * 100 : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export async function detectAnomalies(userId: string) {
  const now = new Date();
  const thisMonth = await getExpenseBreakdown(userId, now.getFullYear(), now.getMonth() + 1);

  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevBreakdown = await getExpenseBreakdown(
    userId,
    lastMonth.getFullYear(),
    lastMonth.getMonth() + 1
  );

  const prevMap = new Map(prevBreakdown.map((c) => [c.categoryId, c.amount]));
  const anomalies: { category: string; change: number; message: string }[] = [];

  for (const cat of thisMonth) {
    const prev = prevMap.get(cat.categoryId) || 0;
    if (prev > 0) {
      const change = ((cat.amount - prev) / prev) * 100;
      if (change > 30) {
        anomalies.push({
          category: cat.name,
          change,
          message: `Pengeluaran ${cat.name} naik ${change.toFixed(0)}% dibanding bulan lalu`,
        });
      }
    }
  }

  const avgTx = await prisma.transaction.aggregate({
    where: { userId, type: "EXPENSE", status: "CLEARED" },
    _avg: { amount: true },
  });

  const recentLarge = await prisma.transaction.findMany({
    where: {
      userId,
      type: "EXPENSE",
      status: "CLEARED",
      amount: { gt: (avgTx._avg.amount || 0) * 3 },
      date: { gte: new Date(now.getFullYear(), now.getMonth(), 1) },
    },
    take: 5,
    orderBy: { amount: "desc" },
  });

  for (const tx of recentLarge) {
    anomalies.push({
      category: tx.payee || "Unknown",
      change: 0,
      message: `Transaksi besar: ${tx.payee} — ${tx.amount.toLocaleString("id-ID")}`,
    });
  }

  return anomalies;
}

export async function getIncomeStatement(userId: string, year: number, month: number) {
  const cashflow = await getCashflow(userId, year, month);
  const expenses = await getExpenseBreakdown(userId, year, month);

  const incomeByCategory = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "INCOME",
      status: "CLEARED",
      date: {
        gte: new Date(year, month - 1, 1),
        lte: new Date(year, month, 0, 23, 59, 59),
      },
    },
    _sum: { amount: true },
  });

  const categories = await prisma.category.findMany({ where: { userId } });
  const catMap = new Map(categories.map((c) => [c.id, c]));

  return {
    income: cashflow.income,
    expense: cashflow.expense,
    net: cashflow.net,
    savingsRate: cashflow.savingsRate,
    incomeBreakdown: incomeByCategory.map((g) => ({
      name: catMap.get(g.categoryId!)?.name || "Unknown",
      amount: g._sum.amount || 0,
    })),
    expenseBreakdown: expenses,
  };
}

export function exportToCSV(transactions: { date: Date; payee: string | null; amount: number; type: string; category?: string | null }[]) {
  const header = "Tanggal,Payee,Jumlah,Tipe,Kategori\n";
  const rows = transactions
    .map((t) =>
      [
        new Date(t.date).toISOString().split("T")[0],
        `"${(t.payee || "").replace(/"/g, '""')}"`,
        t.amount,
        t.type,
        `"${(t.category || "").replace(/"/g, '""')}"`,
      ].join(",")
    )
    .join("\n");
  return header + rows;
}
