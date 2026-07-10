import { NextRequest, NextResponse } from "next/server";
import { getSession, authenticateAgentToken } from "./auth";

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

type RouteContext = { params: Promise<Record<string, string>> };

export function withAuth(
  handler: (req: NextRequest, ctx: { userId: string; params: Record<string, string> }) => Promise<NextResponse>
) {
  return async (req: NextRequest, routeCtx: RouteContext) => {
    try {
      const authHeader = req.headers.get("authorization");
      let userId: string | null = null;

      if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.slice(7);
        const agent = await authenticateAgentToken(token);
        if (agent) userId = agent.userId;
      }

      if (!userId) {
        const session = await getSession();
        if (session) userId = session.userId;
      }

      if (!userId) return error("Unauthorized", 401);

      const params = await routeCtx.params;
      return handler(req, { userId, params });
    } catch (e) {
      if (e instanceof Error && e.message === "UNAUTHORIZED") {
        return error("Unauthorized", 401);
      }
      console.error(e);
      return error("Internal server error", 500);
    }
  };
}

export function withAuthNoParams(
  handler: (req: NextRequest, ctx: { userId: string }) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    try {
      const authHeader = req.headers.get("authorization");
      let userId: string | null = null;

      if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.slice(7);
        const agent = await authenticateAgentToken(token);
        if (agent) userId = agent.userId;
      }

      if (!userId) {
        const session = await getSession();
        if (session) userId = session.userId;
      }

      if (!userId) return error("Unauthorized", 401);

      return handler(req, { userId });
    } catch (e) {
      console.error(e);
      return error("Internal server error", 500);
    }
  };
}
