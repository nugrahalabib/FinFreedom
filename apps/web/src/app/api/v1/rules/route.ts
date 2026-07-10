import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  const rules = await prisma.transactionRule.findMany({
    where: { userId },
    include: { category: true },
    orderBy: { priority: "desc" },
  });
  return json(rules);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const rule = await prisma.transactionRule.create({
    data: { userId, ...body },
    include: { category: true },
  });
  return json(rule, 201);
});
