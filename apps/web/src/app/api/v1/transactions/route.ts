import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuthNoParams } from "@/lib/api-helpers";
import {
  createTransactionWithBalance,
  createTransferWithBalance,
  applyTransactionRules,
} from "@/lib/services/finance";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const accountId = searchParams.get("accountId");
  const categoryId = searchParams.get("categoryId");
  const search = searchParams.get("search");
  const type = searchParams.get("type");
  const limit = parseInt(searchParams.get("limit") || "50");
  const offset = parseInt(searchParams.get("offset") || "0");

  const where: Record<string, unknown> = { userId };
  if (accountId) where.accountId = accountId;
  if (categoryId) where.categoryId = categoryId;
  if (type) where.type = type;
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, Date>).gte = new Date(from);
    if (to) (where.date as Record<string, Date>).lte = new Date(to);
  }
  if (search) {
    where.OR = [
      { payee: { contains: search } },
      { notes: { contains: search } },
    ];
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true, account: true },
      orderBy: { date: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.transaction.count({ where }),
  ]);

  return json({ transactions, total, limit, offset });
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();

  if (!body.accountId || !body.type || body.amount == null || !body.date) {
    return error("accountId, type, amount, and date are required");
  }
  if (typeof body.amount !== "number" || body.amount <= 0) {
    return error("Amount must be a positive number");
  }
  if (body.amount > 500_000_000) {
    return error("Amount exceeds maximum limit of Rp 500.000.000");
  }

  if (body.type === "TRANSFER") {
    if (!body.transferToAccountId) {
      return error("transferToAccountId is required for TRANSFER");
    }
    try {
      const tx = await createTransferWithBalance(userId, {
        fromAccountId: body.accountId,
        toAccountId: body.transferToAccountId,
        amount: body.amount,
        date: new Date(body.date),
        payee: body.payee,
        notes: body.notes,
        status: body.status,
      });
      return json(tx, 201);
    } catch (e) {
      return error(e instanceof Error ? e.message : "Transfer failed");
    }
  }

  let categoryId = body.categoryId;

  if (!categoryId && body.payee) {
    const rule = await applyTransactionRules(userId, body.payee, body.amount);
    if (rule) categoryId = rule.categoryId;
  }

  const tx = await createTransactionWithBalance(userId, {
    accountId: body.accountId,
    categoryId,
    type: body.type,
    amount: body.amount,
    date: new Date(body.date),
    payee: body.payee,
    notes: body.notes,
    tags: body.tags,
    status: body.status,
  });

  return json(tx, 201);
});
