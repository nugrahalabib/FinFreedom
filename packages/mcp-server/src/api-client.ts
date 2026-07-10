const API_BASE = process.env.FINFREEDOM_API_URL || "http://localhost:3000/api/v1";

export interface AgentContext {
  token: string;
  agentName: string;
}

export async function apiCall<T>(
  ctx: AgentContext,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${ctx.token}`,
      "Content-Type": "application/json",
      "X-Agent-Name": ctx.agentName,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API error ${res.status}: ${err}`);
  }

  return res.json() as Promise<T>;
}

export function getAgentContext(extra?: { authToken?: string; meta?: { agentName?: string } }): AgentContext {
  const token = extra?.authToken || process.env.FINFREEDOM_API_TOKEN || "";
  const agentName = extra?.meta?.agentName || process.env.AGENT_NAME || "mcp-server";
  if (!token) throw new Error("No API token provided. Set FINFREEDOM_API_TOKEN or pass Authorization header.");
  return { token, agentName };
}
