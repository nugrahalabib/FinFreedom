<p align="center">
  <img src="docs/assets/banner.svg" alt="FinFreedom — personal finance operating system" width="100%" />
</p>

<h1 align="center">FinFreedom</h1>

<p align="center">
  <b>An Indonesia-native personal finance operating system.</b><br/>
  Track money, budget with intent, plan your FIRE with real Monte-Carlo math —<br/>
  and let your own AI agent read and act on the full picture through a first-class MCP server.
</p>

<p align="center">
  <a href="#-license"><img src="https://img.shields.io/badge/License-MIT-059669.svg?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js" alt="Next.js 15">
  <img src="https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Prisma-6-2d3748?style=flat-square&logo=prisma&logoColor=white" alt="Prisma 6">
  <img src="https://img.shields.io/badge/MCP-ready-7c3aed?style=flat-square" alt="MCP ready">
  <img src="https://img.shields.io/badge/PRs-welcome-10b981?style=flat-square" alt="PRs welcome">
  <img src="https://img.shields.io/badge/Made%20in-Indonesia%20%F0%9F%87%AE%F0%9F%87%A9-ef4444?style=flat-square" alt="Made in Indonesia">
</p>

<p align="center">
  <a href="#-why-finfreedom">Why</a> ·
  <a href="#-feature-tour">Features</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-ai-agents-via-mcp">AI Agents (MCP)</a> ·
  <a href="#-roadmap">Roadmap</a>
</p>

---

## TL;DR

FinFreedom is a full-stack, monorepo finance app that goes far beyond expense
tracking. It combines **multi-method budgeting**, a **FIRE / life-planning engine**
(Monte Carlo, historical backtesting, stress tests), **investment & net-worth
tracking**, and **Indonesia-specific tax/zakat/BPJS logic** — then exposes all of it
to AI agents (Claude, Cursor) through a secure **Model Context Protocol server**.

> **Your data starts empty.** No fake accounts, no demo transactions. Every number on
> the dashboard is computed from what *you* enter — a privacy-first design choice, not
> an afterthought.

<p align="center">
  <img src="docs/assets/dashboard-preview.svg" alt="FinFreedom dashboard preview" width="100%" />
</p>

---

## 💡 Why FinFreedom

Most finance apps are either global tools that ignore the Indonesian context, or
local apps that stop at manual bookkeeping. FinFreedom is built around three ideas
none of the big players combine:

| | Monarch · YNAB · Copilot | **FinFreedom** |
|---|---|---|
| **AI access** | A locked-in built-in assistant | **MCP-first** — *your* Claude/Cursor agent gets scoped, audited access to the real data |
| **Market** | US-centric | **Indonesia-native** — IDR formatting, PPh 21 brackets, zakat/nisab, BPJS, syariah mode |
| **FIRE planning** | Limited or a separate product | **Integrated** — Monte Carlo + backtest + stress tests run on your live net worth |
| **Privacy** | Cloud aggregators | **Strict per-user isolation**, immutable agent audit trail, empty-by-default data |

Three pillars, in one sentence each:

- 🤖 **Agent-native, not agent-locked.** The MCP server is a first-class citizen with
  read/write tools, resources, prompts, scoped tokens, and human-in-the-loop confirmation.
- 🇮🇩 **Indonesia-first.** Rupiah, progressive income tax, zakat calculation on nisab,
  BPJS rates, THR modeling, and an optional Islamic-finance mode.
- 🔥 **Planning over tracking.** Tracking is the input; the output is decisions —
  "when do I reach financial independence, and how confident can I be?"

---

## 🧭 Feature Tour

<table>
<tr>
<td width="50%" valign="top">

### 💸 Money management
- Multi-account: cash, bank, e-wallet, credit, loan, investment, assets
- Manual entry, transfers between accounts, split categories
- **CSV import** with duplicate detection
- **Rules engine** — auto-categorize by payee/amount
- Learns from your corrections (categorization feedback)
- Balance reconciliation

### 🐷 Budgeting (4 real methods)
- **Flex** — allocate from your spending history
- **50/30/20** — needs / wants / savings
- **Zero-Based** — give every rupiah a job
- **Envelope** — per-category rollover
- "Safe to spend" + daily budget, Sankey cash-flow data

</td>
<td width="50%" valign="top">

### 🔥 FIRE & planning
- FIRE number (25× rule, custom withdrawal rate)
- **Monte Carlo** — 1,000 simulations, success probability
- **Historical backtest** over 30 years of returns
- **Stress tests** — crash, job loss, inflation spike, low returns
- What-if scenarios, goals, debt **snowball vs avalanche** simulator

### 📈 Investments & reports
- Manual portfolio (holdings, cost basis, asset class)
- Net worth = assets + investments − liabilities
- Income statement, expense breakdown, CSV export
- **Rule-based anomaly detection** (spending spikes, large txns)

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🇮🇩 Indonesia toolkit
- **Zakat** calculator on gold/silver nisab
- **PPh 21** progressive brackets + PTKP
- **BPJS** Kesehatan & Ketenagakerjaan rates
- Syariah mode (category filtering), THR & bonus modeling

</td>
<td width="50%" valign="top">

### 🤖 AI agents (MCP)
- Stdio + HTTP MCP server (`@modelcontextprotocol/sdk`)
- **13 tools · 4 resources · 4 guided prompts**
- Scoped tokens (`read` / `write` / `admin`), audit log
- Human-in-the-loop confirmation for writes

</td>
</tr>
</table>

---

## 🏗 Architecture

A single TypeScript monorepo (npm workspaces). The web app owns the domain logic and
the REST API; the MCP server is a thin, secure adapter over that same API — so agents
and the UI share one source of truth.

```mermaid
flowchart LR
    subgraph clients [Clients]
        B["Browser UI<br/>(React 19 RSC)"]
        AI["Claude / Cursor<br/>AI Agent"]
    end

    subgraph app ["Next.js 15 App"]
        API["REST API<br/>/api/v1/*"]
        SVC["Domain Services<br/>FIRE · Budget · Reports · ID"]
    end

    MCP["MCP Server<br/>stdio + HTTP"]
    DB[("Prisma ORM<br/>SQLite dev · Postgres prod")]

    B --> API
    AI -->|"Bearer token · scoped · audited"| MCP
    MCP --> API
    API --> SVC
    SVC --> DB
```

### Data model (core entities)

24 Prisma models with per-user isolation. The heart of it:

```mermaid
erDiagram
    User ||--o{ Account : owns
    User ||--o{ Transaction : records
    User ||--o{ Budget : plans
    User ||--o{ Goal : sets
    User ||--o| FirePlan : configures
    User ||--o{ AgentToken : issues
    Account ||--o{ Transaction : contains
    Category ||--o{ Transaction : classifies
    Budget ||--o{ BudgetCategory : allocates
    Goal ||--o{ GoalContribution : funds
    AgentToken ||--o{ AgentAuditLog : writes
```

<details>
<summary><b>All 24 models</b></summary>

`User` · `Session` · `Account` · `Category` · `Transaction` · `TransactionSplit` ·
`Budget` · `BudgetCategory` · `Goal` · `GoalContribution` · `RecurringTransaction` ·
`TransactionRule` · `Bill` · `InvestmentHolding` · `FirePlan` · `FireScenario` ·
`Household` · `HouseholdMember` · `AgentToken` · `AgentAuditLog` ·
`PendingConfirmation` · `ZakatRecord` · `CategorizationFeedback` ·
`BankConnection` / `SyncJob`

</details>

### Tech stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15 (App Router, RSC) · React 19 · Tailwind CSS 4 · Recharts · lucide-react |
| **Backend** | Next.js Route Handlers (`/api/v1`) · domain service layer |
| **Database** | Prisma 6 · SQLite (dev) · PostgreSQL (prod) |
| **Auth** | Custom JWT via `jose` · `bcryptjs` · Google OAuth 2.0 |
| **AI / MCP** | `@modelcontextprotocol/sdk` · Express (HTTP transport) · Zod schemas |
| **Tooling** | TypeScript 5.8 · ESLint · npm workspaces |

---

## 🚀 Quick Start

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Clone
git clone https://github.com/nugrahalabib/FinFreedom.git
cd FinFreedom

# 2. Install (all workspaces)
npm install

# 3. Set up the database (SQLite by default)
npm run db:generate
npm run db:push
npm run db:seed          # creates NO demo data — safe to run

# 4. Run
npm run dev              # → http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000), go to **`/register`**, and create
your account. Data starts empty and fills in as you add accounts and transactions.

> On Windows you can also just run `./setup.ps1`.

<details>
<summary><b>Optional: Google Sign-In</b></summary>

1. Create an OAuth Client in the [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Authorized redirect URI: `http://localhost:3000/api/v1/auth/google/callback`
3. Copy `apps/web/.env.example` → `apps/web/.env` and fill in:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
JWT_SECRET=replace-with-a-long-random-string
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id
```

Email/password login works without any of this.
</details>

<details>
<summary><b>Optional: local dev sample login</b></summary>

```bash
SEED_DEMO=true npm run db:seed
# demo@finfreedom.id / demo123456  (empty account — add your own data)
```
</details>

---

## 🤖 AI Agents via MCP

This is the differentiator. FinFreedom ships a **Model Context Protocol** server so an
AI agent you control can read your finances and (with permission) act on them — using
the exact same API the web app uses.

```bash
npm run mcp:dev          # runs the MCP server (separate terminal)
```

### Connect Claude Desktop

Generate a token in **Settings → AI Agents**, then add to your Claude Desktop config:

```json
{
  "mcpServers": {
    "finfreedom": {
      "command": "npx",
      "args": ["tsx", "packages/mcp-server/src/index.ts"],
      "env": {
        "FINFREEDOM_API_TOKEN": "ff_your_token_here",
        "FINFREEDOM_API_URL": "http://localhost:3000/api/v1"
      }
    }
  }
}
```

Then ask your agent things like *"Do my monthly financial review"* or *"How's my FIRE
progress — run a what-if if I raise my savings rate to 40%?"*

### What the agent can do

| Kind | Examples |
|------|----------|
| **Tools** (13) | `list_accounts`, `list_transactions`, `create_transaction`, `get_budget_status`, `get_net_worth`, `get_fire_projection`, `run_what_if_scenario`, `get_spending_insights`, `generate_report`, `list_goals`, `list_bills`, `list_categories` |
| **Resources** (4) | `finance://summary/monthly`, `finance://net-worth/latest`, `finance://fire/plan`, `finance://goals/active` |
| **Prompts** (4) | `monthly-review`, `fire-checkup`, `debt-strategy`, `tax-prep-id` |

### Security model

- 🔑 **Scoped tokens** — `finance:read` / `finance:write` / `finance:admin`
- 🧾 **Immutable audit log** — every agent action is recorded (agent, tool, params, outcome)
- ✋ **Human-in-the-loop** — write actions can require explicit user confirmation
- 🌐 **OAuth-ready** — Protected Resource Metadata served at `/.well-known/oauth-protected-resource`

See [`docs/MCP-SETUP.md`](docs/MCP-SETUP.md) for Cursor and remote HTTP transport setup.

---

## 📂 Project structure

```
FinFreedom/
├── apps/
│   └── web/                    # Next.js 15 app
│       └── src/
│           ├── app/            # pages + /api/v1 route handlers
│           ├── components/     # UI, layout, auth
│           └── lib/services/   # finance · budget · fire · reports · indonesia · import
├── packages/
│   ├── database/               # Prisma schema, client, seed (24 models)
│   └── mcp-server/             # MCP server: tools · resources · prompts (stdio + HTTP)
├── docs/                       # TDD, OpenAPI 3.1, MCP manifest, wireframes
└── scripts/                    # api-audit.ts — REST integration test suite
```

---

## ✅ Testing & quality

An end-to-end **API integration audit** exercises ~45 checks across auth, accounts,
transactions, budgets, goals, FIRE, investments, reports, Indonesia features, bills,
bank-sync, and agents — including negative cases (unauthenticated access, invalid
routes, absurd amounts).

```bash
npm run dev        # in one terminal
npm run test:api   # in another → PASS / FAIL / WARN report
```

---

## 🧱 Built honestly

FinFreedom labels unfinished features in the UI instead of faking them — a deliberate
integrity choice worth calling out.

| ✅ Implemented | 🚧 On the roadmap |
|---|---|
| Dashboard, transactions, CSV import, rules | Bank auto-sync (BCA, Mandiri, Jago, …) |
| 4 budgeting methods, goals, debt simulator | AI-adaptive budgeting (ML) |
| FIRE engine (Monte Carlo, backtest, stress) | Real-time investment price feeds |
| Manual investments, reports, anomalies | 2FA enforcement & paid-tier gating |
| Zakat, PPh 21, BPJS, syariah mode | Household collaboration UI |
| MCP server (tools/resources/prompts) | OAuth 2.1 full agent flow |

---

## 🗺 Roadmap

The product was designed as seven complete phases (see `docs/` and the PRD):

1. **Foundation** — auth, accounts, transactions, CSV import ✅
2. **Budgeting & goals** — multi-method engine, debt simulator, cash flow ✅
3. **FIRE engine** — Monte Carlo, backtest, stress tests, ID tax ✅
4. **Investments & reports** — portfolio, anomaly detection, exports ✅
5. **MCP server** — tools, resources, prompts, audit log ✅
6. **Indonesia features** — zakat, BPJS, syariah, categorization ✅
7. **Bank auto-sync** — provider integration 🚧

---

## 🤝 Contributing

Contributions are welcome! See [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup, project
conventions, and commit style. Good first areas: tests, docs, new report types, and
additional MCP tools.

---

## 📄 License

Released under the [MIT License](LICENSE) — free to use, learn from, fork, and build on.

---

<p align="center">
  Built with care by <b><a href="https://github.com/nugrahalabib">Nugraha Labib</a></b><br/>
  <sub>If this project is useful or inspiring, please ⭐ the repo — it genuinely helps.</sub>
</p>
