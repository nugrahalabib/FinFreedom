---
name: PRD Financial Tracker
overview: PRD komprehensif untuk aplikasi web pencatatan keuangan personal premium berbasis Indonesia (IDR), dengan isolasi data per user, fitur setara kelas Monarch/YNAB/ProjectionLab, dan MCP server enterprise-grade agar agent AI eksternal dapat membaca/menulis data user secara aman dan teraudit.
todos:
  - id: validate-prd
    content: User review & approve PRD scope, pricing, dan phase priorities
    status: completed
  - id: tdd-schema
    content: "Buat Technical Design Document: database schema (PostgreSQL RLS), API endpoints, MCP tool registry"
    status: completed
  - id: wireframes
    content: Design UI/UX wireframes untuk dashboard, budget, FIRE planner, agent settings
    status: completed
  - id: phase1-foundation
    content: "Phase 1: Scaffold Next.js + backend + auth + accounts + transactions + CSV import"
    status: completed
  - id: phase2-budget
    content: "Phase 2: Budgeting engine (multi-method) + goals + debt simulator + cashflow"
    status: completed
  - id: phase3-fire
    content: "Phase 3: FIRE engine (Monte Carlo, backtesting, tax ID, stress tests)"
    status: completed
  - id: phase4-invest
    content: "Phase 4: Investment portfolio + reports + anomaly detection + exports"
    status: completed
  - id: phase5-mcp
    content: "Phase 5: MCP server (OAuth 2.1, tools/resources/prompts, audit log, agent UX)"
    status: completed
  - id: phase6-id
    content: "Phase 6: Indonesia features (zakat, BPJS, syariah mode) + ML categorization + household"
    status: completed
  - id: phase7-banksync
    content: "Phase 7: Bank auto-sync module (provider evaluation + sync engine)"
    status: completed
isProject: false
---

# PRD: Aplikasi Web Keuangan Personal Premium + MCP Integration

## 1. Executive Summary

**Nama produk (working title):** *FinFreedom* (placeholder — bisa diganti)

**Visi:** Platform keuangan personal eksklusif berbasis web yang membantu setiap user mencapai *financial freedom* melalui perencanaan holistik — bukan sekadar pencatatan pengeluaran, melainkan sistem operasi keuangan pribadi dengan AI agent sebagai asisten.

**Diferensiasi utama vs kompetitor:**


| Aspek         | Monarch / YNAB / Copilot    | FinFreedom                                                              |
| ------------- | --------------------------- | ----------------------------------------------------------------------- |
| AI            | Built-in assistant terbatas | **MCP-first** — agent Claude/Codex/Cursor user sendiri akses penuh data |
| Pasar         | US-centric                  | **Indonesia-native** (IDR, pajak, produk lokal)                         |
| FIRE planning | Terbatas / terpisah         | **Terintegrasi** dengan data real-time user                             |
| Privasi       | Cloud + aggregator          | **Isolasi ketat per user**, audit trail agent                           |


**Keputusan desain dari user:**

- Target pasar: **Indonesia** (IDR, pajak Indonesia, integrasi bank lokal)
- Data transaksi: **Manual + import CSV/OFX/PDF dulu**, auto-sync bank sebagai modul terpisah nanti

**Workspace saat ini:** Greenfield — belum ada kode di `[Financial-Tracker](C:\Users\nugra\Documents\Project\Cursor\Financial-Tracker)`

---

## 2. Competitive Research Summary

### 2.1 Benchmark Global (Best-in-Class Features)

**YNAB** — behavioral change, zero-based budgeting, loan payoff simulator, household sharing (6 user)
**Monarch Money** — all-in-one dashboard, flex budgeting, investment tracking, net worth, AI "Ask Monarch", bill reminders, goal collaboration
**Copilot Money** — ML categorization, adaptive budgets, subscription detection, weekly digest, beautiful UX
**Empower (Personal Capital)** — investment analytics, fee analyzer, retirement planner (free tier)
**ProjectionLab / Firenum / BridgeToFI** — Monte Carlo, historical backtesting, tax-aware withdrawal, Roth conversion, Sankey cashflow, stress testing, milestone decision trees

### 2.2 Benchmark Indonesia

**Finansialku** — edukasi, perencanaan jangka panjang, konsultasi advisor
**Bank Jago** — kantong/envelope budgeting, spend analysis, shared pockets, integrasi Bibit/Stockbit
**Money Manager / Finansialku** — pencatatan manual, laporan PDF

### 2.3 Gap yang FinFreedom Isi

1. Tidak ada app Indonesia yang menggabungkan **FIRE-grade planning + live transaction data + MCP agent access**
2. Tidak ada yang memberikan user **kontrol penuh atas AI agent** via OAuth-scoped MCP (bukan chatbot terkunci)
3. Perencanaan keuangan Indonesia (PPh 21, zakat, BPJS, produk syariah) belum ada di app global

---

## 3. Product Principles

1. **Privacy by isolation** — setiap user = tenant terpisah; zero cross-user visibility
2. **Agent-native, not agent-locked** — MCP sebagai first-class citizen, bukan fitur tambahan
3. **Planning > Tracking** — tracking adalah input; output utamanya adalah keputusan & progress menuju freedom
4. **Indonesia-first, global-ready** — arsitektur multi-currency di schema, UI/logic Indonesia dulu
5. **No half-features** — setiap modul dirilis lengkap (bukan placeholder UI)
6. **Human-in-the-loop for writes** — agent bisa baca bebas; write/destructive actions butuh konfirmasi user (configurable)

---

## 4. User Personas


| Persona                  | Profil                           | Kebutuhan Utama                                     |
| ------------------------ | -------------------------------- | --------------------------------------------------- |
| **The Optimizer**        | Profesional 28-40, income stabil | Budgeting ketat, investasi, FIRE timeline           |
| **The Family Planner**   | Couple/household                 | Shared goals, split expenses, net worth bersama     |
| **The Debt Fighter**     | Usia 25-35, punya utang          | Debt snowball/avalanche, payoff simulator           |
| **The Investor**         | Active di saham/RD/crypto        | Portfolio tracking, allocation, fee analysis        |
| **The Agent Power User** | Tech-savvy, pakai Claude/Codex   | MCP access, automated reports, bulk input via agent |


---

## 5. Feature Specification (Comprehensive)

### Modul A: Authentication & Account Management

- Email + password, Google OAuth, optional Apple OAuth
- **2FA** (TOTP + backup codes)
- Session management (lihat/revoke device aktif)
- Profile: mata uang default IDR, locale id-ID, timezone Asia/Jakarta
- **Subscription tier** (untuk monetisasi): Free trial → Premium
- Account deletion + data export (GDPR-style portability)
- **Household** (opsional, 1 subscription = max 2-6 member seperti YNAB/Monarch) dengan permission granular

### Modul B: Financial Accounts & Institutions

**Account types:**

- Cash, Bank (BCA, Mandiri, BRI, Jago, dll.), E-wallet (GoPay, OVO, DANA, ShopeePay)
- Credit card, Pinjaman (KPR, KKB, pinjol, kartu kredit)
- Investment (Reksa Dana, Saham, Crypto, Deposito, Emas, Obligasi)
- Asset (properti, kendaraan) — manual valuation
- Liability tracking

**Fitur account:**

- Opening balance + reconciliation
- Multi-currency support (schema) — display IDR default
- Account grouping (Personal, Joint, Business side-income)
- Hide/archive closed accounts
- **Import:** CSV, OFX/QFX, Excel template, PDF bank statement (OCR phase 2)
- **Auto-sync bank** (modul terpisah nanti): Finverse/Plaid-equivalent untuk ID banks

### Modul C: Transaction Management

- Manual entry: amount, date, payee, category, account, tags, notes, attachments (receipt photo)
- **Split transactions** (multi-category)
- **Transfer** antar account (exclude from P&L)
- Recurring transactions (daily/weekly/monthly/custom cron)
- Bulk edit, bulk categorize, bulk delete (with undo stack)
- **Smart rules engine:** IF payee contains X AND amount > Y THEN category Z + tag
- **ML categorization** (learn from user corrections — Copilot-style)
- Duplicate detection on import
- Pending vs cleared status
- Search & filter advanced (date range, amount range, category, tag, account, full-text)

### Modul D: Budgeting Engine (Multi-Philosophy)

User pilih **satu atau kombinasi** metode:

1. **Zero-Based (YNAB-style)** — "Give every rupiah a job"; assign to category until income = allocated
2. **Envelope / Kantong (Jago-style)** — virtual pockets per goal/category
3. **Flex Budget (Monarch-style)** — Fixed / Flexible / Non-monthly buckets
4. **Percentage-based** — 50/30/20, custom ratios
5. **AI-Adaptive** — suggest budget dari 3-6 bulan history

**Fitur budgeting:**

- Monthly + annual views
- Rollover unused budget (configurable per category)
- Budget vs actual dengan variance analysis
- "Safe to spend" indicator (real-time)
- Budget templates (single, couple, family, FIRE-focused)
- Budget alerts (80%, 100%, overspend)
- Per-category notes & targets

### Modul E: Goals & Milestones

- **Savings goals:** dana darurat, DP rumah, liburan, nikah, haji/umrah
- **Debt payoff goals:** snowball vs avalanche simulator dengan timeline & total interest saved
- **FIRE milestones:** target net worth, target passive income, target retirement age
- Progress bar, projected completion date, contribution suggestions
- Link goal ↔ account/pocket (auto-allocate)
- Shared household goals dengan contribution tracking per member
- Celebration & streak gamification (subtle, not childish)

### Modul F: Net Worth & Cash Flow

- Real-time net worth dashboard (assets - liabilities)
- Historical net worth chart (daily/monthly/yearly)
- **Cash flow statement:** income vs expense vs savings rate
- **Sankey diagram** aliran uang (ProjectionLab-style)
- Savings rate tracking (% of gross/net income)
- Runway calculator (berapa bulan bisa hidup tanpa income)
- Month-over-month & year-over-year comparison

### Modul G: Investment Portfolio

- Holdings: ticker/name, quantity, cost basis, current price (manual or API)
- Asset allocation pie (equity, fixed income, crypto, cash, property)
- Performance: total return, CAGR, vs benchmark (IHSG, S&P500 optional)
- Dividend/coupon income tracking
- **Fee analyzer** — detect hidden fees, expense ratios
- Rebalancing suggestions (target allocation drift alert)
- Integration markers untuk Bibit/Stockbit/Ajaib (manual sync dulu, API later)
- Unrealized vs realized gain/loss

### Modul H: FIRE & Life Planning Engine (Killer Feature)

Terinspirasi ProjectionLab + Firenum + BridgeToFI:

- **Life model builder:** income streams, expense phases, one-time events (jual rumah, inheritance, lahir anak)
- **FIRE number calculator:** 25x rule, custom withdrawal rate, Indonesia cost-of-living adjustment
- **Monte Carlo simulation:** 1,000-10,000 runs, success probability %
- **Historical backtesting:** test plan against historical market data
- **Stress tests:** market crash, job loss, inflation spike, healthcare cost surge
- **Withdrawal strategy planner:** sequence of account depletion (taxable → pension → etc.)
- **Tax-aware projections (Indonesia):**
  - PPh 21 (progressive brackets)
  - PPh final (deposito, obligasi)
  - Capital gains (saham BEI 0.1%)
  - PPN 12% untuk expense modeling
- **Retirement timeline:** "You reach FI on [date]" dengan confidence interval
- **What-if playground:** slider untuk retirement age, savings rate, return assumption
- **Milestone decision trees:** IF market drops 30% THEN reduce spending X%
- Export plan as PDF report

### Modul I: Bills, Subscriptions & Reminders

- Bill calendar dengan due dates
- Recurring bill auto-detection dari transaction patterns
- Subscription tracker (Netflix, Spotify, SaaS, gym, dll.)
- "Forgotten subscription" alert (Copilot-style)
- Bill pay reminders (push/email/in-app)
- Upcoming cash requirement forecast (30/60/90 hari)

### Modul J: Reports & Analytics

- Pre-built reports: Income Statement, Expense Breakdown, Category Trends, Merchant Analysis, Tax Summary
- Custom report builder (dimensions, filters, group by)
- Weekly AI digest email (spending recap, anomalies, progress to goals)
- Anomaly detection (unusual spending spike)
- Export: PDF, Excel, CSV
- Scheduled reports (monthly auto-send)

### Modul K: Indonesia-Specific Features

- **Zakat & infak/sedekah tracker** — kalkulasi nisab (emas/perak), riwayat, reminder Ramadan
- **BPJS tracking** — iuran Kesehatan/Ketenagakerjaan sebagai recurring expense
- **Islamic finance mode** (optional): hide interest-based categories, syariah-compliant labels
- **THR & bonus modeling** — seasonal income di FIRE planner
- **Pajak tahunan prep** — ringkasan penghasilan kena pajak, estimasi PPh 21
- Format Rupiah native (Rp 1.234.567,89)
- Holiday-aware budgeting (Lebaran, Natal spending spikes)

### Modul L: In-App AI Assistant (Complement to MCP)

- Chat interface untuk user yang tidak pakai external agent
- Natural language queries: "Berapa pengeluaran makan bulan lalu?"
- Proactive insights card di dashboard
- Powered by same backend API yang MCP gunakan (single source of truth)

---

## 6. MCP Server Architecture (First-Class)

```mermaid
flowchart TB
    subgraph clients [AI Clients]
        Claude[Claude Desktop/Codex]
        Cursor[Cursor Agent]
        Custom[Custom Agent]
    end

    subgraph auth [Auth Layer]
        OAuth[OAuth 2.1 Auth Server]
        PRM["Protected Resource Metadata RFC9728"]
    end

    subgraph mcp [MCP Server]
        Gateway[MCP Gateway]
        Tools[Tools Layer]
        Resources[Resources Layer]
        Prompts[Prompts Layer]
        Audit[Audit Logger]
    end

    subgraph app [Web App Backend]
        API[REST/GraphQL API]
        DB[(PostgreSQL RLS)]
    end

    Claude --> OAuth
    Cursor --> OAuth
    Custom --> OAuth
    OAuth --> Gateway
    Gateway --> Tools
    Gateway --> Resources
    Gateway --> Prompts
    Tools --> Audit
    Tools --> API
    Resources --> API
    API --> DB
```



### 6.1 MCP Tools (Write + Read)


| Tool                       | Scope | Description                                   |
| -------------------------- | ----- | --------------------------------------------- |
| `list_accounts`            | read  | Daftar semua account user                     |
| `get_account_balance`      | read  | Saldo account spesifik                        |
| `list_transactions`        | read  | Filter by date/category/account               |
| `create_transaction`       | write | Tambah transaksi (butuh confirm jika enabled) |
| `update_transaction`       | write | Edit transaksi                                |
| `bulk_import_transactions` | write | Import batch dari agent                       |
| `list_categories`          | read  | Category tree                                 |
| `create_category`          | write | Tambah kategori custom                        |
| `get_budget_status`        | read  | Budget vs actual per category                 |
| `update_budget_allocation` | write | Assign budget                                 |
| `list_goals`               | read  | Semua goals + progress                        |
| `create_goal`              | write | Buat goal baru                                |
| `update_goal_contribution` | write | Allocate ke goal                              |
| `get_net_worth`            | read  | Snapshot net worth                            |
| `get_cashflow_summary`     | read  | Income/expense/savings rate periode           |
| `get_fire_projection`      | read  | FIRE timeline & success rate                  |
| `run_what_if_scenario`     | read  | Simulate parameter change                     |
| `generate_report`          | read  | Generate report JSON/PDF URL                  |
| `list_bills`               | read  | Upcoming bills                                |
| `create_bill`              | write | Tambah bill reminder                          |
| `get_spending_insights`    | read  | Top categories, trends, anomalies             |
| `reconcile_account`        | write | Mark reconciliation                           |


### 6.2 MCP Resources (Read-Only Context)


| Resource URI                 | Content                 |
| ---------------------------- | ----------------------- |
| `finance://summary/monthly`  | Ringkasan bulan ini     |
| `finance://net-worth/latest` | Net worth snapshot      |
| `finance://budget/{month}`   | Budget status bulan     |
| `finance://goals/active`     | Active goals + progress |
| `finance://fire/plan`        | FIRE plan configuration |
| `finance://categories/tree`  | Full category hierarchy |
| `finance://accounts/list`    | Account registry        |


### 6.3 MCP Prompts (Workflow Templates)


| Prompt             | Use Case                               |
| ------------------ | -------------------------------------- |
| `monthly-review`   | Guided monthly financial review        |
| `fire-checkup`     | Assess FIRE progress & recommendations |
| `debt-strategy`    | Analyze & recommend payoff strategy    |
| `budget-rebalance` | Suggest budget reallocation            |
| `tax-prep-id`      | Prepare Indonesia tax summary          |
| `spending-audit`   | Deep dive unusual spending             |


### 6.4 MCP Security Model

- **OAuth 2.1 + PKCE** per MCP spec (2025-06-18)
- **RFC 9728** Protected Resource Metadata di `/.well-known/oauth-protected-resource`
- **RFC 8707** Resource Indicators — token scoped ke MCP server URI
- **Scoped permissions per API key/agent:**
  - `finance:read` — all read tools + resources
  - `finance:write` — create/update transactions, goals, budgets
  - `finance:admin` — delete, bulk operations, settings
- **Personal Access Tokens** untuk local agents (Claude Desktop) dengan expiry + rotation
- **Human-in-the-loop:** write tools return `pending_confirmation` token; user approve di web app
- **Immutable audit log:** timestamp, user_id, agent_id, tool, sanitized params, outcome, duration
- **Rate limiting:** 100 req/min read, 20 req/min write per user
- **IP allowlist** (optional, enterprise tier)

### 6.5 Agent Connection UX (Web App Settings)

User flow di Settings → "AI Agents":

1. Generate MCP connection URL + OAuth client
2. Pilih scope permissions (read-only recommended default)
3. Copy config snippet untuk Claude Desktop / Cursor / Codex
4. Lihat audit log semua agent activity
5. Revoke agent access anytime

---

## 7. Data Architecture & Security

```mermaid
flowchart LR
    subgraph tenant [Per-User Isolation]
        User[User ID]
        RLS[PostgreSQL Row Level Security]
        Enc[Field-Level Encryption]
    end

    User --> RLS
    RLS --> Enc
```



- **PostgreSQL** dengan Row Level Security — setiap query scoped `user_id = auth.uid()`
- **Encryption at rest:** AES-256 database encryption
- **Encryption in transit:** TLS 1.3 everywhere
- **Sensitive fields:** encrypt account numbers, notes (optional)
- **No shared tables** between users — zero cross-tenant queries
- **Backup:** daily encrypted backup, 30-day retention
- **Audit trail:** separate immutable log table
- **Session:** JWT short-lived + refresh token rotation

---

## 8. Recommended Tech Stack


| Layer       | Technology                                                    | Rationale                                    |
| ----------- | ------------------------------------------------------------- | -------------------------------------------- |
| Frontend    | **Next.js 15** (App Router) + TypeScript                      | SSR, SEO, modern React                       |
| UI          | **Tailwind CSS** + **shadcn/ui** + **Recharts/D3**            | Premium feel, chart-heavy                    |
| Backend API | **FastAPI (Python)** or **NestJS (TypeScript)**               | Type-safe, async, MCP SDK support            |
| Database    | **PostgreSQL 16** + RLS                                       | Multi-tenant isolation                       |
| ORM         | **Prisma** or **Drizzle**                                     | Type-safe migrations                         |
| Auth        | **Auth.js / Clerk / Supabase Auth**                           | OAuth 2.1 ready                              |
| MCP Server  | **TypeScript MCP SDK** (official `@modelcontextprotocol/sdk`) | Spec-compliant                               |
| Cache       | **Redis**                                                     | Session, rate limit, MCP token cache         |
| Queue       | **BullMQ**                                                    | Background jobs (reports, ML categorization) |
| Storage     | **S3-compatible** (receipt attachments)                       | Scalable file storage                        |
| Email       | **Resend / SendGrid**                                         | Digests, alerts                              |
| Hosting     | **Vercel** (frontend) + **Railway/Fly.io** (API + MCP)        | Scalable, cost-effective                     |
| Monitoring  | **Sentry** + structured logging                               | Error tracking, MCP audit                    |


---

## 9. Information Architecture (Web App Pages)

```
/                       → Dashboard (net worth, cashflow, alerts, FIRE progress)
/transactions           → Transaction list + filters + bulk actions
/transactions/new       → Quick add
/accounts               → Account management
/budget                 → Budget planner (multi-method)
/goals                  → Goals & debt payoff
/investments            → Portfolio tracker
/fire                   → FIRE & life planner
/reports                → Reports & analytics
/bills                  → Bills & subscriptions
/categories             → Category management
/import                 → CSV/OFX/PDF import wizard
/settings               → Profile, security, household
/settings/agents        → MCP connection & audit log
/settings/export        → Data export
```

---

## 10. Non-Functional Requirements


| Requirement      | Target                                     |
| ---------------- | ------------------------------------------ |
| Page load        | < 2s (dashboard)                           |
| API response     | < 200ms p95 (read), < 500ms (write)        |
| Uptime           | 99.9%                                      |
| Concurrent users | 10,000+ (architecture target)              |
| Data retention   | Unlimited (user controls)                  |
| Mobile           | Responsive web (PWA phase 2)               |
| Accessibility    | WCAG 2.1 AA                                |
| i18n             | Bahasa Indonesia default, English optional |


---

## 11. Monetization Model


| Tier         | Price (IDR)                           | Features                                                 |
| ------------ | ------------------------------------- | -------------------------------------------------------- |
| **Trial**    | Free 14 hari                          | Full access                                              |
| **Premium**  | Rp 99.000/bulan atau Rp 990.000/tahun | All features + MCP access + household (2 member)         |
| **Premium+** | Rp 149.000/bulan                      | + 6 household members + priority support + advanced FIRE |


Competitive positioning: setara Monarch ($99/yr) tapi dengan MCP + FIRE engine + Indonesia-native.

---

## 12. Implementation Roadmap (Development Phases)

> Bukan MVP fitur — semua fitur dirancang lengkap. Phase = urutan development untuk manage complexity.

### Phase 1: Foundation (8-10 minggu)

- Auth (email, OAuth, 2FA), user isolation (RLS)
- Account CRUD, manual transactions, categories
- Basic dashboard (net worth, recent transactions)
- CSV import wizard
- Core API design (REST, OpenAPI spec)

### Phase 2: Budgeting & Goals (6-8 minggu)

- Multi-method budgeting engine
- Goals & debt payoff simulator
- Recurring transactions & rules engine
- Cash flow & Sankey visualization

### Phase 3: FIRE Engine (8-10 minggu)

- Life model builder
- Monte Carlo + historical backtesting
- Stress testing & what-if scenarios
- Indonesia tax modeling
- FIRE dashboard integration

### Phase 4: Investment & Reports (6-8 minggu)

- Portfolio tracker & allocation
- Pre-built + custom reports
- Anomaly detection & weekly digest
- PDF/Excel export

### Phase 5: MCP Server (6-8 minggu)

- MCP server implementation (tools, resources, prompts)
- OAuth 2.1 auth flow
- Agent settings UI + audit log
- Human-in-the-loop confirmation flow
- Documentation & connection guides (Claude, Cursor, Codex)

### Phase 6: Indonesia Features & Polish (4-6 minggu)

- Zakat tracker, BPJS, THR modeling
- Islamic finance mode
- ML categorization
- Household sharing
- PWA, performance optimization

### Phase 7: Bank Auto-Sync (Modul Terpisah, 8+ minggu)

- Evaluasi provider (Finverse, direct bank API)
- OAuth bank connection flow
- Transaction sync engine + dedup
- Reconciliation automation

**Total estimasi:** 46-58 minggu (~11-14 bulan) untuk 1-2 full-stack dev + 1 designer part-time

---

## 13. Success Metrics (KPIs)


| Metric                | Target (Year 1)   |
| --------------------- | ----------------- |
| Registered users      | 5,000             |
| Paid conversion       | 15%               |
| Monthly active (MAU)  | 60% of registered |
| MCP agent connections | 30% of paid users |
| Avg session duration  | > 5 min           |
| FIRE plan created     | 40% of paid users |
| NPS                   | > 50              |
| Churn (monthly)       | < 5%              |


---

## 14. Risks & Mitigations


| Risk                               | Mitigation                                     |
| ---------------------------------- | ---------------------------------------------- |
| MCP spec masih evolving            | Abstract MCP layer; follow spec updates        |
| Bank API Indonesia terbatas        | Manual/import first (confirmed); partner later |
| Scope creep (fitur terlalu banyak) | Strict phase gates; feature flags              |
| Security breach (financial data)   | RLS, encryption, audit, pen testing            |
| ML categorization accuracy         | Start rule-based; ML as enhancement            |
| Regulatory (OJK/data privacy)      | UU PDP compliance; no fund custody             |


---

## 15. Deliverables dari PRD Ini

1. **PRD document** (dokumen ini) — requirements & scope
2. **Technical Design Document (TDD)** — database schema, API spec, MCP tool definitions
3. **UI/UX Wireframes** — key screens (dashboard, budget, FIRE, agent settings)
4. **OpenAPI 3.1 spec** — REST API contract
5. **MCP manifest** — tool/resource/prompt registry
6. **Implementation** — phased development per roadmap above

