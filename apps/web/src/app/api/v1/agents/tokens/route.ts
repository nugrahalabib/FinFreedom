import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error, withAuthNoParams } from "@/lib/api-helpers";
import { createAgentToken, approveConfirmation } from "@/lib/services/import";
import { createTransactionWithBalance } from "@/lib/services/finance";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const view = new URL(req.url).searchParams.get("view");

  if (view === "audit-log") {
    const logs = await prisma.agentAuditLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return json(logs);
  }

  if (view === "pending") {
    const pending = await prisma.pendingConfirmation.findMany({
      where: { userId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    });
    return json(pending);
  }

  const tokens = await prisma.agentToken.findMany({
    where: { userId, isRevoked: false },
    select: {
      id: true,
      name: true,
      scopes: true,
      expiresAt: true,
      lastUsedAt: true,
      requireConfirm: true,
      createdAt: true,
    },
  });
  return json(tokens);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();

  if (body.action === "approve") {
    const payload = await approveConfirmation(body.confirmationId, userId);
    if (payload.tool === "create_transaction") {
      const tx = await createTransactionWithBalance(userId, payload.data);
      return json({ approved: true, result: tx });
    }
    return json({ approved: true, payload });
  }

  if (body.action === "reject") {
    await prisma.pendingConfirmation.updateMany({
      where: { id: body.confirmationId, userId },
      data: { status: "REJECTED", resolvedAt: new Date() },
    });
    return json({ rejected: true });
  }

  const token = await createAgentToken(userId, {
    name: body.name,
    scopes: body.scopes || ["finance:read"],
    expiresInDays: body.expiresInDays || 90,
    requireConfirm: body.requireConfirm ?? true,
  });

  return json({
    id: token.id,
    name: token.name,
    rawToken: token.rawToken,
    scopes: token.scopes,
    expiresAt: token.expiresAt,
    mcpConfig: {
      mcpServers: {
        finfreedom: {
          url: process.env.MCP_SERVER_URL || "http://localhost:3001/mcp",
          headers: { Authorization: `Bearer ${token.rawToken}` },
        },
      },
    },
  }, 201);
});
