import { prisma } from "@finfreedom/database";
import crypto from "crypto";

export async function createAgentToken(
  userId: string,
  data: { name: string; scopes: string[]; expiresInDays: number; requireConfirm?: boolean }
) {
  const rawToken = `ff_${crypto.randomBytes(32).toString("hex")}`;
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  const token = await prisma.agentToken.create({
    data: {
      userId,
      name: data.name,
      tokenHash,
      scopes: data.scopes.join(","),
      expiresAt: new Date(Date.now() + data.expiresInDays * 24 * 60 * 60 * 1000),
      requireConfirm: data.requireConfirm ?? true,
    },
  });

  return { ...token, rawToken };
}

export async function createPendingConfirmation(
  userId: string,
  agentName: string,
  toolName: string,
  payload: unknown
) {
  return prisma.pendingConfirmation.create({
    data: {
      userId,
      agentName,
      toolName,
      payload: JSON.stringify(payload),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
}

export async function approveConfirmation(id: string, userId: string) {
  const pending = await prisma.pendingConfirmation.findFirst({
    where: { id, userId, status: "PENDING" },
  });
  if (!pending) throw new Error("Not found");

  await prisma.pendingConfirmation.update({
    where: { id },
    data: { status: "APPROVED", resolvedAt: new Date() },
  });

  return JSON.parse(pending.payload);
}

export function parseCSV(content: string): { date: string; payee: string; amount: number; type: string }[] {
  const lines = content.trim().split("\n");
  const results: { date: string; payee: string; amount: number; type: string }[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",").map((p) => p.trim().replace(/^"|"$/g, ""));
    if (parts.length < 3) continue;

    const [date, payee, amountStr, type = "EXPENSE"] = parts;
    const amount = Math.abs(parseFloat(amountStr.replace(/[^\d.-]/g, "")));
    if (isNaN(amount)) continue;

    results.push({ date, payee, amount, type: type.toUpperCase() });
  }

  return results;
}

export async function importCSVTransactions(
  userId: string,
  accountId: string,
  content: string,
  defaultCategoryId?: string
) {
  const rows = parseCSV(content);
  let imported = 0;
  let skipped = 0;

  for (const row of rows) {
    const hash = crypto.createHash("md5").update(`${accountId}-${row.date}-${row.amount}-${row.payee}`).digest("hex");
    const existing = await prisma.transaction.findFirst({ where: { userId, importHash: hash } });
    if (existing) {
      skipped++;
      continue;
    }

    const { createTransactionWithBalance, applyTransactionRules } = await import("./finance");
    const rule = await applyTransactionRules(userId, row.payee, row.amount);

    const tx = await createTransactionWithBalance(userId, {
      accountId,
      categoryId: rule?.categoryId || defaultCategoryId,
      type: row.type === "INCOME" ? "INCOME" : "EXPENSE",
      amount: row.amount,
      date: new Date(row.date),
      payee: row.payee,
      tags: rule?.tags || undefined,
    });

    await prisma.transaction.update({
      where: { id: tx.id },
      data: { importHash: hash },
    });

    imported++;
  }

  return { imported, skipped, total: rows.length };
}
