import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuth } from "@/lib/api-helpers";
import { updateAccountBalance } from "@/lib/services/finance";

export const PATCH = withAuth(async (req, { userId, params }) => {
  const body = await req.json();
  const existing = await prisma.transaction.findFirst({
    where: { id: params.id, userId },
  });
  if (!existing) return error("Not found", 404);

  const tx = await prisma.transaction.update({
    where: { id: params.id },
    data: {
      ...body,
      date: body.date ? new Date(body.date) : undefined,
    },
    include: { category: true, account: true },
  });

  await updateAccountBalance(tx.accountId, userId);
  return json(tx);
});

export const DELETE = withAuth(async (_req, { userId, params }) => {
  const existing = await prisma.transaction.findFirst({
    where: { id: params.id, userId },
  });
  if (!existing) return error("Not found", 404);

  let paired = null;
  if (existing.transferToId) {
    paired = await prisma.transaction.findFirst({ where: { id: existing.transferToId, userId } });
  } else if (existing.type === "TRANSFER") {
    paired = await prisma.transaction.findFirst({ where: { transferToId: existing.id, userId } });
  }

  const accountIds = new Set([existing.accountId]);
  if (paired) accountIds.add(paired.accountId);

  if (paired) await prisma.transaction.delete({ where: { id: paired.id } });
  await prisma.transaction.delete({ where: { id: params.id } });

  for (const accountId of accountIds) {
    await updateAccountBalance(accountId, userId);
  }
  return json({ success: true });
});
