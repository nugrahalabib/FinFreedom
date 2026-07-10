import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  const recurring = await prisma.recurringTransaction.findMany({
    where: { userId },
    orderBy: { nextDueDate: "asc" },
  });
  return json(recurring);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const recurring = await prisma.recurringTransaction.create({
    data: {
      userId,
      ...body,
      startDate: new Date(body.startDate),
      endDate: body.endDate ? new Date(body.endDate) : null,
      nextDueDate: new Date(body.nextDueDate || body.startDate),
    },
  });
  return json(recurring, 201);
});
