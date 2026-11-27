<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg"><img src="docs/readme/banner-light.svg" width="100%" alt="FinFreedom. A personal finance app for Indonesia: budgets, FIRE planning and an MCP server for your own AI agent."></picture>

<p align="center"><a href="#getting-started">Getting started</a> · <a href="https://github.com/nugrahalabib">More of my work</a> · <a href="https://nugrahalabib.com">nugrahalabib.com</a></p>

## Overview

FinFreedom is a personal finance web app for people in Indonesia. It tracks accounts and transactions in Rupiah, runs four budget methods, plans financial independence with Monte Carlo simulation, and estimates PPh 21, zakat and BPJS.

Global finance apps are built around US banks and taxes, and many local apps stop at bookkeeping. FinFreedom treats tracking as the input and planning as the output: when can I stop working, and how sure can I be?

It also ships an MCP server with 13 tools, 4 resources and 4 prompts, so the owner's own AI agent can read the same numbers and add transactions through the same API the web app uses.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/features-dark.svg"><img src="docs/readme/features-light.svg" width="100%" alt="What FinFreedom does: Accounts and transactions, CSV import without duplicates, Four budget methods, FIRE planner, Goals and debt payoff, Investments and net worth, Indonesia toolkit, MCP server for your agent."></picture>

## Why it exists

FinFreedom is a personal finance web app for people in Indonesia. It records accounts and transactions in Rupiah, runs four budget methods, and turns the numbers into a plan for financial independence with Monte Carlo simulation, a historical backtest and stress tests. PPh 21, zakat and BPJS helpers are built in. An MCP server lets the owner's own AI agent read the same data and add transactions through the app's REST API. Nugraha Labib Mujaddid designed and built it and released it under the MIT license.

Global personal finance apps are built around US banks, US taxes and US retirement accounts. Local apps mostly stop at recording income and spending. Neither answers the question people actually ask: when can I stop depending on a salary, and how sure can I be?

Indonesian details also matter for a real plan: amounts in Rupiah, progressive PPh 21 brackets, BPJS contributions and zakat on savings above the nisab.

Apps that add AI usually ship their own assistant inside the app. FinFreedom takes the other route: it exposes the user's data to the agent the user already works with, through the Model Context Protocol.

| Who | What they do with it |
| --- | --- |
| **Person planning their money** | Records accounts and transactions or imports a CSV, picks a budget method, sets savings and debt goals, and follows FIRE progress on the dashboard. |
| **The person's AI agent** | Connects with a token from the AI Agents page and uses 13 tools, 4 resources and 4 guided prompts, for example a monthly review or a FIRE check-up. |
| **Developer or contributor** | Runs the monorepo offline on SQLite, extends the services or the MCP tools, and checks changes with the API audit script. |

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/before-after-dark.svg"><img src="docs/readme/before-after-light.svg" width="100%" alt="Before and after"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/journey-dark.svg"><img src="docs/readme/journey-light.svg" width="100%" alt="How it works, step by step"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/value-dark.svg"><img src="docs/readme/value-light.svg" width="100%" alt="What it changes"></picture>

## Tour

### 1. Dashboard and accounts

The dashboard opens with net worth, this month's savings rate, what is safe to spend for the rest of the month and FIRE progress. Below it are this month's cash flow, the Monte Carlo success rate and the latest transactions. Accounts cover cash, bank, e-wallet, credit card, loan, investment and asset types.

- Net worth adds account balances and investment holdings, minus cards, loans and other liabilities.
- Balances are recomputed from cleared transactions, so a pending one does not move them yet.
- A new user sees an empty state that points to the first account and the first transaction.

<img src="docs/readme/screens/01-dashboard.jpg" width="100%" alt="Dashboard for an invented household in November 2026.">

<sub>Dashboard for an invented household in November 2026.</sub>

<p><img src="docs/readme/screens/03-accounts.jpg" width="100%" alt="Six accounts: bank, savings, cash, e-wallet, credit card and a motorbike loan."></p>

<sub>Six accounts: bank, savings, cash, e-wallet, credit card and a motorbike loan.</sub>

### 2. Transactions and CSV import

Transactions list income, expenses and transfers with category, account and status, and can be searched. A CSV with date, payee, amount and type imports into one account. Each row gets a hash of account, date, amount and payee, so importing the same file again skips every row.

- Transfers create two linked entries and update both accounts.
- Payee rules can set the category during import or entry.
- Amounts must be positive and at most Rp 500,000,000 per transaction.

<img src="docs/readme/screens/02-transactions.jpg" width="100%" alt="Transaction list with transfers, a pending entry and income in green.">

<sub>Transaction list with transfers, a pending entry and income in green.</sub>

<p><img src="docs/readme/screens/04-import.jpg" width="100%" alt="The sample CSV imported a second time: all 5 rows skipped as duplicates."></p>

<sub>The sample CSV imported a second time: all 5 rows skipped as duplicates.</sub>

### 3. Budgets, bills and goals

The budget page applies one of four methods to the month and groups categories into fixed, flexible and non-monthly. Bills list recurring payments with their next due date. Goals track savings and debts, and a simulator compares paying debts by smallest balance (snowball) or highest interest (avalanche).

- Flex allocates from spending history, 50/30/20 splits needs, wants and savings, zero-based leaves nothing unallocated, envelope adds rollover.
- Safe to spend and a daily amount come from what is left in flexible categories.
- Debts come from debt goals and from card and loan accounts; a missing interest rate defaults to 12 percent a year.
- Subscriptions are marked separately from other bills.

<img src="docs/readme/screens/05-budget-50-30-20.jpg" width="100%" alt="November budget with the 50/30/20 method.">

<sub>November budget with the 50/30/20 method.</sub>

<p><img src="docs/readme/screens/12-bills.jpg" width="49%" alt="Bills and subscriptions with their next due dates."> <img src="docs/readme/screens/06-goals.jpg" width="49%" alt="Active debts and savings goals with progress."></p>

<sub>Left: Bills and subscriptions with their next due dates. · Right: Active debts and savings goals with progress.</sub>

<p><img src="docs/readme/screens/07-debt-simulator.jpg" width="100%" alt="Snowball against avalanche on the same four debts and extra payment."></p>

<sub>Snowball against avalanche on the same four debts and extra payment.</sub>

### 4. FIRE planner

The FIRE number is yearly expenses divided by the withdrawal rate. The planner runs 1,000 Monte Carlo simulations on the current net worth and monthly savings, shows the median year of financial independence and the 10th and 90th percentile, and runs five stress tests on demand.

- Stress tests: a 30 percent market crash, six months of job loss, inflation 5 points higher, 4 percent returns, retiring 5 years earlier.
- The projection API also returns a historical backtest that replays 30 years of annual returns against the same target.
- The same projection is available to the agent through get_fire_projection and run_what_if_scenario.

<img src="docs/readme/screens/08-fire-planner.jpg" width="100%" alt="FIRE number, success rate, median year and one simulated net worth path.">

<sub>FIRE number, success rate, median year and one simulated net worth path.</sub>

<p><img src="docs/readme/screens/09-fire-stress-tests.jpg" width="100%" alt="Monte Carlo percentiles and the five stress tests."></p>

<sub>Monte Carlo percentiles and the five stress tests.</sub>

### 5. Investments, reports and the Indonesia toolkit

Holdings are entered by hand with quantity, cost and current price, and the portfolio shows gain or loss, allocation by asset class, estimated yearly fees and rebalance alerts against equal weights. Reports show this month's income statement, a breakdown by category and simple anomaly checks. Settings hold the zakat, PPh 21 and BPJS estimates and an Islamic finance mode.

- Prices are manual; the page says so and there is no market feed.
- Anomalies flag categories up more than 30 percent on last month and single expenses above three times the average.
- Reports export to CSV.
- PPh 21 uses the progressive brackets; zakat is 2.5 percent when savings pass the gold nisab; BPJS covers health, JHT and pension contributions.

<img src="docs/readme/screens/10-investments.jpg" width="100%" alt="Portfolio of invented holdings with fees and rebalance alerts.">

<sub>Portfolio of invented holdings with fees and rebalance alerts.</sub>

<p><img src="docs/readme/screens/11-reports.jpg" width="49%" alt="Income statement, expense breakdown and anomaly checks for November."> <img src="docs/readme/screens/13-indonesia-toolkit.jpg" width="49%" alt="Zakat, PPh 21 and BPJS estimates from the recorded data."></p>

<sub>Left: Income statement, expense breakdown and anomaly checks for November. · Right: Zakat, PPh 21 and BPJS estimates from the recorded data.</sub>

### 6. AI agents over MCP

The AI Agents page creates bearer tokens with a name, a scope level and an expiry. The token is shown once together with a ready MCP config. The MCP server in the same repo turns the REST API into 13 tools, 4 resources and 4 guided prompts that any MCP client can use.

- Tools cover accounts, balances, transactions, budget status, goals, net worth, FIRE projection, what-if scenarios, insights, bills, reports and categories.
- Prompts: monthly review, FIRE check-up, debt strategy and an Indonesian tax summary.
- Tokens can be revoked from the same page; the server stores only their SHA-256 hash.

<img src="docs/readme/screens/14-ai-agents.jpg" width="100%" alt="A new agent token (masked) with its MCP config, and the active tokens.">

<sub>A new agent token (masked) with its MCP config, and the active tokens.</sub>

## How it is built

FinFreedom is an npm workspaces monorepo. apps/web is a Next.js 15 App Router app with React 19 and Tailwind CSS 4. It holds the pages, the REST API under /api/v1 and the domain services in src/lib/services: finance, budget, fire, investment, reports, indonesia and import. packages/database holds the Prisma 6 schema with 25 models on SQLite, and packages/mcp-server holds the MCP server.

The dashboard is a server component that calls the services directly. The other pages are client components that call the REST API with the session cookie. Sign-in uses email and password hashed with bcrypt, or Google OAuth when it is configured; the session is a signed JWT in an httpOnly cookie that is checked against a Session row on every request.

The MCP server registers 13 tools with Zod input schemas, 4 resources and 4 prompts through the official TypeScript SDK. Every tool is a call to the same REST API with a bearer token, so the agent goes through the same validation and services as the web app. The stdio transport is the main one; an Express based HTTP transport is included.

The FIRE engine is plain TypeScript. Monthly returns are drawn from a normal distribution with 15 percent yearly volatility, expenses grow with inflation each year, and the result reports the success rate, the median, 10th and 90th percentile years and five sample paths.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture-dark.svg"><img src="docs/readme/architecture-light.svg" width="100%" alt="How FinFreedom is built."></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/data-model-dark.svg"><img src="docs/readme/data-model-light.svg" width="100%" alt="Data model"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-1-dark.svg"><img src="docs/readme/flow-1-light.svg" width="100%" alt="Importing a bank CSV"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-2-dark.svg"><img src="docs/readme/flow-2-light.svg" width="100%" alt="An agent checks FIRE progress"></picture>

### Security

- Passwords are hashed with bcrypt at cost 12, and registration requires at least 8 characters.
- The session JWT is signed with HS256 and sent in an httpOnly, SameSite Lax cookie that is Secure in production.
- Sessions are checked against a database row, so signing out ends the session on the server.
- Agent tokens are 32 random bytes shown once; only their SHA-256 hash is stored, with an expiry date and a revoke action.
- Google sign-in uses a state cookie to tie the callback to the browser that started it.

### Decisions

| Decision | Why |
| --- | --- |
| MCP server as an API client | Tools call the same REST API as the web app, so people and agents share one set of rules and one place to fix bugs. |
| Empty by default | No demo accounts or sample transactions are created, so every number on the dashboard comes from what the user entered. |
| Label what is unfinished | Bank sync and AI-adaptive budgeting are shown as not available in the app instead of being simulated. |
| SQLite first | npm install and a local file are enough to run every feature, with no database server or paid key. |

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/stack-dark.svg"><img src="docs/readme/stack-light.svg" width="100%" alt="FinFreedom stack."></picture>

### Highlights

- The MCP server is a thin client of the REST API, so the agent and the web app share one set of business rules.
- Agent tokens are 32 random bytes shown once and stored only as SHA-256 hashes, with an expiry date and a revoke button.
- Sessions are signed JWTs checked against a session row, so signing out deletes the session on the server.
- Unfinished features such as bank sync are labelled as not available in the UI instead of showing fake data.
- An API audit script signs up a throwaway user and runs 43 checks across every module and error cases; all 43 passed on a local run.

## Getting started

FinFreedom runs on one machine with a SQLite file. It needs no paid keys and no outside service.
Google sign-in is optional; email and password work without it.

## Requirements

- Node.js 18 or newer and npm (verified with Node 22.16 and npm 10.9)

## 1. Install

```bash
git clone https://github.com/nugrahalabib/FinFreedom.git
cd FinFreedom
npm install
```

## 2. Environment files

Two files, both copied from their examples. Only variable names are listed here.

| File | Variables |
| --- | --- |
| `packages/database/.env` | `DATABASE_URL` (the example points to a local SQLite file) |
| `apps/web/.env` | `NEXT_PUBLIC_APP_URL`, `JWT_SECRET`, `DATABASE_URL`, optional `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` |

```bash
cp packages/database/.env.example packages/database/.env
cp apps/web/.env.example apps/web/.env
```

- `packages/database/.env` is required: `npm run db:push` stops with a missing `DATABASE_URL`
  error without it.
- Set `JWT_SECRET` to a long random string, for example the output of
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Never deploy without it.
- Put the same `DATABASE_URL` in `apps/web/.env` too. An absolute path such as
  `file:/full/path/to/FinFreedom/packages/database/prisma/dev.db` avoids any doubt about which file is used.
- `NEXT_PUBLIC_APP_URL` must match the address you open, including the port. It is also used for
  the Google redirect and for `/.well-known/oauth-protected-resource`.

## 3. Database

```bash
npm run db:generate   # Prisma client
npm run db:push       # creates the SQLite tables (25 models)
npm run db:seed       # creates nothing unless SEED_DEMO=true
```

`SEED_DEMO=true npm run db:seed` creates an empty sample login for local development only. Its
address and password are in `packages/database/prisma/seed.ts`.

## 4. Run

```bash
npm run dev           # http://localhost:3000
```

Open `/register`, create an account, then add accounts and transactions. Every number starts at
zero. To use another port, run Next.js from the web workspace and update `NEXT_PUBLIC_APP_URL`:

```bash
cd apps/web
npx next dev -p 4731
```

For a production build: `npm run build`, then `npm run start --workspace=apps/web`. The build
downloads the Inter font from Google Fonts (`next/font/google`), so it needs internet access; `next dev`
still serves pages offline.

On Windows, `setup.ps1` runs install, generate, push and seed. It does not create the demo login it
prints at the end, so register at `/register` afterwards.

### FIRE plan

The FIRE Planner page has no form yet and keeps showing "Loading..." until a plan exists. Create one
with the API while signed in, for example from the browser console on any app page:

```js
await fetch("/api/v1/fire/plan", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ currentAge: 29, retirementAge: 45, monthlyIncome: 18000000,
    monthlyExpenses: 9500000, withdrawalRate: 4, returnRate: 9, inflationRate: 3.5 }),
});
```

### CSV import

`docs/sample-import.csv` shows the format: `Tanggal,Payee,Jumlah,Tipe` (date, payee, amount,
`INCOME` or `EXPENSE`). Import it on the Import page into one account. Importing the same file
twice skips the rows already there.

## 5. Connect your AI agent (MCP)

1. In the app, open **AI Agents** (`/settings/agents`), create a token and copy it. It is shown once.
2. Point your MCP client at the stdio server. The server reads `FINFREEDOM_API_TOKEN` and
   `FINFREEDOM_API_URL` (default `http://localhost:3000/api/v1`):

```json
{
  "mcpServers": {
    "finfreedom": {
      "command": "npx",
      "args": ["tsx", "/full/path/to/FinFreedom/packages/mcp-server/src/index.ts"],
      "env": {
        "FINFREEDOM_API_TOKEN": "<token from the AI Agents page>",
        "FINFREEDOM_API_URL": "http://localhost:3000/api/v1"
      }
    }
  }
}
```

`npm run mcp:dev` starts the same stdio server in watch mode for development. The server exposes 13
tools, 4 resources (`finance://summary/monthly`, `finance://net-worth/latest`, `finance://fire/plan`,
`finance://goals/active`) and 4 prompts (`monthly-review`, `fire-checkup`, `debt-strategy`,
`tax-prep-id`). The web app must be running, because every tool calls its REST API.

An HTTP transport also exists in `packages/mcp-server/src/http.ts` (`/mcp` and `/health`, port from
`PORT`, default 3001). It has no npm script; start it with `npx tsx src/http.ts` inside
`packages/mcp-server`. Optional variables: `AGENT_NAME` for the MCP server, `MCP_SERVER_URL` for
the config snippet the AI Agents page shows.

## 6. API audit

`scripts/api-audit.ts` signs up a throwaway user and checks every module, including negative
cases, against a running server. It reads `API_BASE` (default `http://localhost:3000`):

```bash
npm run test:api
# another port:
API_BASE=http://localhost:4731 npx tsx scripts/api-audit.ts
```

## Using PostgreSQL

`packages/database/prisma/schema.prisma` sets `provider = "sqlite"`. Changing `DATABASE_URL` alone is
not enough: change the provider to `postgresql` as well, then run `npm run db:push` against the new
database. This path was not tested.

## What was run for this guide

On 26 Nov 2026, in a fresh copy of the repo: `npm install`, `npm run db:generate`, `npm run db:push`
with both `.env` files, `next build` and `next start` on port 4731, registration through the API,
sign-in through the login page, CSV import of `docs/sample-import.csv`, the FIRE plan call above,
the stdio MCP server with `tools/list`, `resources/list`, `prompts/list` and two tool calls, and the
API audit. The only change in the copy: the Inter font was loaded from local files, because the
machine had no access to Google Fonts during `next build`.

## Project structure

```
FinFreedom/
├── apps/web/                  Next.js 15 app
│   └── src/
│       ├── app/(app)/         dashboard, transactions, accounts, budget, bills, import,
│       │                      goals, investments, fire, reports, settings
│       ├── app/api/v1/        REST route handlers
│       ├── components/        layout, UI kit, auth
│       └── lib/services/      finance, budget, fire, investment, reports, indonesia, import
├── packages/database/         Prisma schema (25 models), client, seed
├── packages/mcp-server/       MCP server: tools, resources, prompts (stdio and HTTP)
├── docs/                      OpenAPI 3.1 draft, MCP manifest, MCP setup, design notes, sample CSV
└── scripts/api-audit.ts       REST integration checks
```

## License

MIT. See [LICENSE](LICENSE).

---

<sub>Made by [Nugraha Labib Mujaddid](https://github.com/nugrahalabib) · [nugrahalabib.com](https://nugrahalabib.com) · [nugrahalabib@gmail.com](mailto:nugrahalabib@gmail.com)</sub>

## Related

- [Buff Your Money](https://github.com/nugrahalabib/agentbuff-bym-showcase)
- [AI Co-Founder](https://github.com/nugrahalabib/AgentBuff-Co-Founder)
- [AgentBuff](https://github.com/nugrahalabib/agentbuff-showcase)
- [All my work on GitHub](https://github.com/nugrahalabib)
