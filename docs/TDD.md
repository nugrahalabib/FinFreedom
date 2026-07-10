# Technical Design Document — FinFreedom

## 1. Architecture Overview

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  Next.js    │────▶│  API Routes  │────▶│  Prisma ORM     │
│  Web App    │     │  /api/v1/*   │     │  PostgreSQL RLS │
└─────────────┘     └──────────────┘     └─────────────────┘
       │                    ▲
       │                    │
┌──────▼──────┐     ┌──────┴───────┐
│  Auth.js    │     │  MCP Server  │
│  (OAuth)    │     │  (stdio/HTTP)│
└─────────────┘     └──────────────┘
```

## 2. Database Schema

All tenant-scoped tables include `userId` with Row Level Security policies enforced at application layer (Prisma middleware) and PostgreSQL RLS in production.

### Core Entities

| Table | Purpose |
|-------|---------|
| User | Auth, profile, subscription, locale |
| Session | Active sessions for revocation |
| Account | Financial accounts (bank, wallet, investment) |
| Category | Hierarchical expense/income categories |
| Transaction | All financial movements |
| TransactionSplit | Multi-category splits |
| Budget | Monthly budget allocations |
| BudgetCategory | Per-category budget amounts |
| Goal | Savings/debt/FIRE goals |
| GoalContribution | Goal funding history |
| RecurringTransaction | Scheduled transactions |
| TransactionRule | Auto-categorization rules |
| Bill | Bills & subscriptions |
| InvestmentHolding | Portfolio positions |
| FirePlan | FIRE life model |
| FireScenario | What-if scenarios |
| Household | Shared household groups |
| HouseholdMember | Members with permissions |
| AgentToken | MCP/API tokens for AI agents |
| AgentAuditLog | Immutable agent action log |
| PendingConfirmation | Human-in-the-loop write queue |
| ZakatRecord | Zakat payment history |
| BankConnection | Auto-sync connections (Phase 7) |
| SyncJob | Bank sync job status |

### Key Indexes

- `Transaction(userId, date DESC)`
- `Transaction(userId, accountId, date)`
- `Budget(userId, year, month)`
- `AgentAuditLog(userId, createdAt DESC)`

## 3. API Endpoints (REST v1)

Base: `/api/v1`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/session`
- `POST /auth/2fa/setup`
- `POST /auth/2fa/verify`

### Accounts
- `GET /accounts`
- `POST /accounts`
- `GET /accounts/:id`
- `PATCH /accounts/:id`
- `DELETE /accounts/:id`
- `POST /accounts/:id/reconcile`

### Transactions
- `GET /transactions` (filters: date, category, account, search)
- `POST /transactions`
- `GET /transactions/:id`
- `PATCH /transactions/:id`
- `DELETE /transactions/:id`
- `POST /transactions/bulk`
- `POST /transactions/import/csv`

### Categories
- `GET /categories`
- `POST /categories`
- `PATCH /categories/:id`
- `DELETE /categories/:id`

### Budget
- `GET /budget?year=&month=`
- `PUT /budget`
- `GET /budget/safe-to-spend`
- `GET /budget/cashflow`

### Goals
- `GET /goals`
- `POST /goals`
- `PATCH /goals/:id`
- `POST /goals/:id/contribute`
- `POST /goals/debt-simulator`

### FIRE
- `GET /fire/plan`
- `PUT /fire/plan`
- `POST /fire/monte-carlo`
- `POST /fire/backtest`
- `POST /fire/stress-test`
- `POST /fire/what-if`

### Investments
- `GET /investments/holdings`
- `POST /investments/holdings`
- `PATCH /investments/holdings/:id`
- `GET /investments/allocation`
- `GET /investments/performance`

### Reports
- `GET /reports/income-statement`
- `GET /reports/expense-breakdown`
- `GET /reports/anomalies`
- `POST /reports/custom`
- `GET /reports/export/:format`

### Bills
- `GET /bills`
- `POST /bills`
- `PATCH /bills/:id`
- `GET /bills/upcoming`

### Dashboard
- `GET /dashboard/summary`
- `GET /dashboard/net-worth`
- `GET /dashboard/net-worth/history`

### Agents (MCP)
- `GET /agents/tokens`
- `POST /agents/tokens`
- `DELETE /agents/tokens/:id`
- `GET /agents/audit-log`
- `GET /agents/pending-confirmations`
- `POST /agents/pending-confirmations/:id/approve`
- `POST /agents/pending-confirmations/:id/reject`

### Indonesia
- `GET /id/zakat/calculate`
- `POST /id/zakat/records`
- `GET /id/tax/summary`

### Bank Sync (Phase 7)
- `GET /bank-sync/providers`
- `POST /bank-sync/connections`
- `POST /bank-sync/connections/:id/sync`

## 4. MCP Tool Registry

See `docs/mcp-manifest.json` for full definitions.

Scopes:
- `finance:read` — read tools + resources
- `finance:write` — create/update operations
- `finance:admin` — delete, bulk, settings

## 5. Security

- JWT sessions via Auth.js, 15min access / 7d refresh
- bcrypt password hashing (cost 12)
- TOTP 2FA with backup codes
- All API routes validate session + userId scope
- Agent tokens: SHA-256 hashed, scoped, expiring
- Rate limits: 100 read/min, 20 write/min per user
- Audit log: append-only, no UPDATE/DELETE

## 6. Deployment

- Web: Vercel
- Database: PostgreSQL 16 (Supabase/Railway)
- MCP: Fly.io or Railway (HTTP transport)
- Redis: Upstash (rate limiting, sessions)
