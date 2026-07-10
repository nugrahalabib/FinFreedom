# MCP Setup Guide — FinFreedom

## Prerequisites

- FinFreedom web app running (`npm run dev`)
- Agent token generated at `/settings/agents`

## Claude Desktop (stdio)

```json
{
  "mcpServers": {
    "finfreedom": {
      "command": "npx",
      "args": ["tsx", "C:/Users/nugra/Documents/Project/Cursor/Financial-Tracker/packages/mcp-server/src/index.ts"],
      "env": {
        "FINFREEDOM_API_TOKEN": "ff_your_token_here",
        "FINFREEDOM_API_URL": "http://localhost:3000/api/v1"
      }
    }
  }
}
```

## Cursor IDE

Add the same config to Cursor MCP settings with your generated bearer token.

## HTTP Transport (remote)

```bash
cd packages/mcp-server
FINFREEDOM_API_URL=http://localhost:3000/api/v1 npx tsx src/http.ts
```

Connect to `http://localhost:3001/mcp`

## Available Tools

| Tool | Scope | Description |
|------|-------|-------------|
| list_accounts | read | All accounts |
| list_transactions | read | Filtered transactions |
| create_transaction | write | Add transaction |
| get_budget_status | read | Budget vs actual |
| get_net_worth | read | Net worth snapshot |
| get_fire_projection | read | FIRE analysis |
| run_what_if_scenario | read | Simulate changes |
| get_spending_insights | read | Anomalies |
| generate_report | read | Income statement |

## Scopes

- `finance:read` — read tools + resources
- `finance:write` — create/update
- `finance:admin` — delete, bulk ops

## OAuth (Production)

Protected Resource Metadata: `/.well-known/oauth-protected-resource`
