import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuth } from "@/lib/api-helpers";

export const DELETE = withAuth(async (_req, { userId, params }) => {
  await prisma.agentToken.updateMany({
    where: { id: params.id, userId },
    data: { isRevoked: true },
  });
  return json({ success: true });
});
