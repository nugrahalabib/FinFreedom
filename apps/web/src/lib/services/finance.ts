import { prisma, TransactionType } from "@finfreedom/database";

export async function updateAccountBalance(accountId: string, userId: string) {
  const account = await prisma.account.findFirst({
    where: { id: accountId, userId },
  });
  if (!account) return;

  const transactions = await prisma.transaction.findMany({
    where: { accountId, userId, status: "CLEARED" },
  });

  let balance = account.openingBalance;
  for (const tx of transactions) {
    if (tx.type === "INCOME") balance += tx.amount;
    else if (tx.type === "EXPENSE") balance -= tx.amount;
    else if (tx.type === "TRANSFER") {
      // Outgoing leg has transferToId; incoming leg receives the funds.
      if (tx.transferToId) balance -= tx.amount;
      else balance += tx.amount;
    }
  }

  await prisma.account.update({
    where: { id: accountId },
    data: { balance },
  });
}

export async function getNetWorth(userId: string) {
  const accounts = await prisma.account.findMany({
    where: { userId, isArchived: false, includeInNetWorth: true },
  });

  const assets = accounts
    .filter((a) => !["LOAN", "LIABILITY", "CREDIT_CARD"].includes(a.type))
    .reduce((s, a) => s + a.balance, 0);

  const liabilities = accounts
    .filter((a) => ["LOAN", "LIABILITY", "CREDIT_CARD"].includes(a.type))
    .reduce((s, a) => s + Math.abs(a.balance), 0);

  const holdings = await prisma.investmentHolding.findMany({ where: { userId } });
  const investmentValue = holdings.reduce((s, h) => s + h.quantity * h.currentPrice, 0);

  return {
    total: assets + investmentValue - liabilities,
    assets: assets + investmentValue,
    liabilities,
    investmentValue,
  };
}

export async function getCashflow(userId: string, year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: { gte: start, lte: end },
      type: { in: ["INCOME", "EXPENSE"] },
      status: "CLEARED",
    },
    include: { category: true },
  });

  const income = transactions.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
  const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;

  return { income, expense, net: income - expense, savingsRate, transactions };
}

export async function applyTransactionRules(userId: string, payee: string, amount: number) {
  const rules = await prisma.transactionRule.findMany({
    where: { userId, isActive: true },
    orderBy: { priority: "desc" },
  });

  for (const rule of rules) {
    if (rule.payeeMatch && !payee.toLowerCase().includes(rule.payeeMatch.toLowerCase())) continue;
    if (rule.amountMin && amount < rule.amountMin) continue;
    if (rule.amountMax && amount > rule.amountMax) continue;
    return { categoryId: rule.categoryId, tags: rule.tags };
  }

  const feedback = await prisma.categorizationFeedback.findFirst({
    where: { userId, payee: { contains: payee.slice(0, 10) } },
    orderBy: { createdAt: "desc" },
  });
  if (feedback) return { categoryId: feedback.categoryId };

  return null;
}

export async function createTransactionWithBalance(
  userId: string,
  data: {
    accountId: string;
    categoryId?: string;
    type: TransactionType;
    amount: number;
    date: Date;
    payee?: string;
    notes?: string;
    tags?: string;
    status?: "PENDING" | "CLEARED";
  }
) {
  if (data.type === "TRANSFER") {
    throw new Error("Use createTransferWithBalance for TRANSFER transactions");
  }

  const tx = await prisma.transaction.create({
    data: { userId, ...data, status: data.status || "CLEARED" },
    include: { category: true, account: true },
  });

  if (tx.status === "CLEARED") {
    await updateAccountBalance(tx.accountId, userId);
  }

  return tx;
}

export async function createTransferWithBalance(
  userId: string,
  data: {
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    date: Date;
    payee?: string;
    notes?: string;
    status?: "PENDING" | "CLEARED";
  }
) {
  if (data.fromAccountId === data.toAccountId) {
    throw new Error("Akun sumber dan tujuan harus berbeda");
  }

  const [fromAccount, toAccount] = await Promise.all([
    prisma.account.findFirst({ where: { id: data.fromAccountId, userId } }),
    prisma.account.findFirst({ where: { id: data.toAccountId, userId } }),
  ]);

  if (!fromAccount || !toAccount) {
    throw new Error("Akun tidak ditemukan");
  }

  const status = data.status || "CLEARED";
  const shared = {
    userId,
    amount: data.amount,
    date: data.date,
    payee: data.payee,
    notes: data.notes,
    status,
    type: "TRANSFER" as const,
  };

  const incoming = await prisma.transaction.create({
    data: { ...shared, accountId: data.toAccountId },
  });

  const outgoing = await prisma.transaction.create({
    data: { ...shared, accountId: data.fromAccountId, transferToId: incoming.id },
    include: { category: true, account: true },
  });

  if (status === "CLEARED") {
    await updateAccountBalance(data.fromAccountId, userId);
    await updateAccountBalance(data.toAccountId, userId);
  }

  return outgoing;
}

export async function logAgentAction(
  userId: string,
  agentName: string,
  toolName: string,
  parameters: unknown,
  outcome: string,
  durationMs?: number
) {
  await prisma.agentAuditLog.create({
    data: {
      userId,
      agentName,
      toolName,
      parameters: JSON.stringify(parameters),
      outcome,
      durationMs,
    },
  });
}
