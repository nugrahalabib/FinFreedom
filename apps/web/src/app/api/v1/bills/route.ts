import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  const bills = await prisma.bill.findMany({
    where: { userId, isActive: true },
    orderBy: { dueDay: "asc" },
  });

  const now = new Date();
  const upcoming = bills.map((b) => {
    let dueDate = new Date(now.getFullYear(), now.getMonth(), b.dueDay);
    if (dueDate < now) dueDate = new Date(now.getFullYear(), now.getMonth() + 1, b.dueDay);
    return { ...b, nextDueDate: dueDate };
  });

  return json(upcoming);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const bill = await prisma.bill.create({ data: { userId, ...body } });
  return json(bill, 201);
});
