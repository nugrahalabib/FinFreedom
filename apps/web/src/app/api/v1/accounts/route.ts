import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuthNoParams } from "@/lib/api-helpers";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  const accounts = await prisma.account.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });
  return json(accounts);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const account = await prisma.account.create({
    data: {
      userId,
      name: body.name,
      type: body.type,
      group: body.group || "PERSONAL",
      balance: body.openingBalance || 0,
      openingBalance: body.openingBalance || 0,
      currency: body.currency || "IDR",
      institution: body.institution,
      color: body.color,
      icon: body.icon,
    },
  });
  return json(account, 201);
});
