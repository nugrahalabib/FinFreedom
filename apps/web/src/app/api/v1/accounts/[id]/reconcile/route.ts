import { NextRequest } from "next/server";
import { json, error, withAuth } from "@/lib/api-helpers";
import { updateAccountBalance } from "@/lib/services/finance";
import { prisma } from "@finfreedom/database";

export const POST = withAuth(async (req, { userId, params }) => {
  const { balance } = await req.json();
  const account = await prisma.account.findFirst({
    where: { id: params.id, userId },
  });
  if (!account) return error("Not found", 404);

  await prisma.account.update({
    where: { id: params.id },
    data: { openingBalance: balance, lastReconciledAt: new Date() },
  });

  await updateAccountBalance(params.id, userId);
  const updated = await prisma.account.findUnique({ where: { id: params.id } });
  return json(updated);
});
