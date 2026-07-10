import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuth } from "@/lib/api-helpers";
import { updateAccountBalance } from "@/lib/services/finance";

export const GET = withAuth(async (_req, { userId, params }) => {
  const account = await prisma.account.findFirst({
    where: { id: params.id, userId },
  });
  if (!account) return error("Not found", 404);
  return json(account);
});

export const PATCH = withAuth(async (req, { userId, params }) => {
  const body = await req.json();
  const account = await prisma.account.updateMany({
    where: { id: params.id, userId },
    data: body,
  });
  if (account.count === 0) return error("Not found", 404);
  const updated = await prisma.account.findUnique({ where: { id: params.id } });
  return json(updated);
});

export const DELETE = withAuth(async (_req, { userId, params }) => {
  const result = await prisma.account.deleteMany({
    where: { id: params.id, userId },
  });
  if (result.count === 0) return error("Not found", 404);
  return json({ success: true });
});
