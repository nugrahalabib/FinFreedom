import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { apiCall, getAgentContext, type AgentContext } from "./api-client.js";

export function registerTools(server: McpServer) {
  server.tool(
    "list_accounts",
    "List all financial accounts for the user",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string; meta?: { agentName?: string } });
      const data = await apiCall<unknown[]>(ctx, "/accounts");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_account_balance",
    "Get balance for a specific account",
    { accountId: z.string().describe("Account ID") },
    async ({ accountId }, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall<{ balance: number; name: string }>(ctx, `/accounts/${accountId}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "list_transactions",
    "List transactions with optional filters",
    {
      from: z.string().optional(),
      to: z.string().optional(),
      accountId: z.string().optional(),
      categoryId: z.string().optional(),
      search: z.string().optional(),
      limit: z.number().optional(),
    },
    async (args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const params = new URLSearchParams();
      Object.entries(args).forEach(([k, v]) => { if (v) params.set(k, String(v)); });
      const data = await apiCall(ctx, `/transactions?${params}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_transaction",
    "Create a new transaction",
    {
      accountId: z.string(),
      type: z.enum(["INCOME", "EXPENSE", "TRANSFER"]),
      amount: z.number(),
      date: z.string(),
      payee: z.string().optional(),
      categoryId: z.string().optional(),
      notes: z.string().optional(),
    },
    async (args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/transactions", { method: "POST", body: JSON.stringify(args) });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_budget_status",
    "Get budget vs actual for a month",
    { year: z.number(), month: z.number() },
    async ({ year, month }, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, `/budget?year=${year}&month=${month}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "list_goals",
    "List all goals with progress",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/goals");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_net_worth",
    "Get current net worth snapshot",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/dashboard/summary");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_fire_projection",
    "Get FIRE timeline and Monte Carlo results",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/fire/plan");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "run_what_if_scenario",
    "Simulate FIRE parameter changes",
    {
      savingsRate: z.number().optional(),
      returnRate: z.number().optional(),
      monthlyExpenses: z.number().optional(),
    },
    async (changes, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/fire/plan", {
        method: "POST",
        body: JSON.stringify({ action: "what-if", changes }),
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_spending_insights",
    "Get spending trends and anomalies",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/reports?type=anomalies");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "list_bills",
    "List upcoming bills and subscriptions",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/bills");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "generate_report",
    "Generate income statement report",
    { year: z.number().optional(), month: z.number().optional() },
    async (args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const now = new Date();
      const year = args.year || now.getFullYear();
      const month = args.month || now.getMonth() + 1;
      const data = await apiCall(ctx, `/reports?type=income-statement&year=${year}&month=${month}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "list_categories",
    "List category tree",
    {},
    async (_args, extra) => {
      const ctx = getAgentContext(extra as { authToken?: string });
      const data = await apiCall(ctx, "/categories");
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}

export function registerResources(server: McpServer) {
  server.resource("monthly-summary", "finance://summary/monthly", async (uri, extra) => {
    const ctx = getAgentContext(extra as { authToken?: string });
    const data = await apiCall(ctx, "/dashboard/summary");
    return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(data) }] };
  });

  server.resource("net-worth", "finance://net-worth/latest", async (uri, extra) => {
    const ctx = getAgentContext(extra as { authToken?: string });
    const data = await apiCall<{ netWorth: unknown }>(ctx, "/dashboard/summary");
    return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(data.netWorth) }] };
  });

  server.resource("fire-plan", "finance://fire/plan", async (uri, extra) => {
    const ctx = getAgentContext(extra as { authToken?: string });
    const data = await apiCall(ctx, "/fire/plan");
    return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(data) }] };
  });

  server.resource("active-goals", "finance://goals/active", async (uri, extra) => {
    const ctx = getAgentContext(extra as { authToken?: string });
    const data = await apiCall(ctx, "/goals");
    return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(data) }] };
  });
}

export function registerPrompts(server: McpServer) {
  server.prompt("monthly-review", "Guided monthly financial review", {}, async () => ({
    messages: [{
      role: "user" as const,
      content: {
        type: "text" as const,
        text: `Lakukan review keuangan bulanan. Gunakan tools: get_net_worth, get_budget_status, get_spending_insights, list_goals.
        
Berikan ringkasan dalam Bahasa Indonesia:
1. Net worth dan perubahan
2. Budget vs actual (kategori over/under)
3. Anomali pengeluaran
4. Progress goals
5. Rekomendasi actionable`,
      },
    }],
  }));

  server.prompt("fire-checkup", "Assess FIRE progress", {}, async () => ({
    messages: [{
      role: "user" as const,
      content: {
        type: "text" as const,
        text: `Analisis progress FIRE user. Gunakan get_fire_projection dan run_what_if_scenario.
        
Laporkan: success rate, estimated FI year, stress test results, dan 3 rekomendasi untuk mempercepat FI.`,
      },
    }],
  }));

  server.prompt("debt-strategy", "Debt payoff strategy analysis", {}, async () => ({
    messages: [{
      role: "user" as const,
      content: {
        type: "text" as const,
        text: `Analisis strategi pelunasan utang. Bandingkan snowball vs avalanche. Berikan timeline dan total bunga.`,
      },
    }],
  }));

  server.prompt("tax-prep-id", "Indonesia tax summary", {}, async () => ({
    messages: [{
      role: "user" as const,
      content: {
        type: "text" as const,
        text: `Siapkan ringkasan pajak Indonesia (PPh 21). Gunakan generate_report dan data transaksi income.`,
      },
    }],
  }));
}
