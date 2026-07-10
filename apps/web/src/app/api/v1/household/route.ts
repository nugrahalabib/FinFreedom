import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";

export const GET = withAuthNoParams(async (_req, { userId }) => {
  const memberships = await prisma.householdMember.findMany({
    where: { userId },
    include: {
      household: {
        include: {
          members: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
          goals: true,
        },
      },
    },
  });
  return json(memberships.map((m) => m.household));
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();

  if (body.action === "invite") {
    const household = await prisma.household.create({
      data: {
        name: body.name || "Household",
        members: {
          create: { userId, role: "OWNER" },
        },
      },
      include: { members: true },
    });
    return json(household, 201);
  }

  return json({ error: "Unknown action" }, 400);
});

export const PATCH = withAuthNoParams(async (req, { userId }) => {
  const { islamicMode } = await req.json();
  await prisma.user.update({ where: { id: userId }, data: { islamicMode } });
  return json({ islamicMode });
});
