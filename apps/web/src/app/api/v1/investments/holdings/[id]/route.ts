import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuth } from "@/lib/api-helpers";

export const PATCH = withAuth(async (req, { userId, params }) => {
  const body = await req.json();
  const result = await prisma.investmentHolding.updateMany({
    where: { id: params.id, userId },
    data: body,
  });
  if (result.count === 0) return error("Not found", 404);
  return json(await prisma.investmentHolding.findUnique({ where: { id: params.id } }));
});

export const DELETE = withAuth(async (_req, { userId, params }) => {
  const result = await prisma.investmentHolding.deleteMany({
    where: { id: params.id, userId },
  });
  if (result.count === 0) return error("Not found", 404);
  return json({ success: true });
});
