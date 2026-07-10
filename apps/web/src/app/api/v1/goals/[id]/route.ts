import { prisma } from "@finfreedom/database";
import { json, error, withAuth } from "@/lib/api-helpers";

export const PATCH = withAuth(async (req, { userId, params }) => {
  const body = await req.json();
  const result = await prisma.goal.updateMany({
    where: { id: params.id, userId },
    data: {
      ...body,
      targetDate: body.targetDate ? new Date(body.targetDate) : undefined,
    },
  });
  if (result.count === 0) return error("Not found", 404);
  return json(await prisma.goal.findUnique({ where: { id: params.id } }));
});

export const DELETE = withAuth(async (_req, { userId, params }) => {
  const result = await prisma.goal.deleteMany({
    where: { id: params.id, userId },
  });
  if (result.count === 0) return error("Not found", 404);
  return json({ success: true });
});

export const POST = withAuth(async (req, { userId, params }) => {
  const { amount, notes } = await req.json();
  const goal = await prisma.goal.findFirst({ where: { id: params.id, userId } });
  if (!goal) return error("Not found", 404);

  await prisma.goalContribution.create({
    data: { goalId: goal.id, amount, notes },
  });

  await prisma.goal.update({
    where: { id: goal.id },
    data: { currentAmount: goal.currentAmount + amount },
  });

  return json(
    await prisma.goal.findUnique({
      where: { id: goal.id },
      include: { contributions: true },
    })
  );
});
