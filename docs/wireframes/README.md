# FinFreedom UI/UX Wireframes

## Design System

- **Primary:** Emerald `#059669` (growth, prosperity)
- **Background:** Slate `#0f172a` (dark) / `#f8fafc` (light)
- **Accent:** Amber `#f59e0b` (alerts, FIRE progress)
- **Font:** Inter (UI), JetBrains Mono (numbers)
- **Currency:** Rp 1.234.567 (id-ID locale)

---

## 1. Dashboard (`/`)

```
┌──────────────────────────────────────────────────────────────┐
│ [Logo] FinFreedom          🔍 Search    🔔    [Avatar ▼]    │
├──────────┬───────────────────────────────────────────────────┤
│ Dashboard│  Net Worth                    Savings Rate       │
│ Transaksi│  ┌─────────────────┐          ┌──────────────┐   │
│ Akun     │  │ Rp 245.000.000  │          │    32.5%     │   │
│ Budget   │  │ ▲ +2.3% bulan   │          │  ▲ +1.2%     │   │
│ Goals    │  └─────────────────┘          └──────────────┘   │
│ Investasi│                                                   │
│ FIRE     │  ┌──────────────── Net Worth Chart ────────────┐ │
│ Laporan  │  │     📈 12-month trend line                  │ │
│ Tagihan  │  └─────────────────────────────────────────────┘ │
│ Import   │                                                   │
│ Settings │  ┌─ Safe to Spend ─┐ ┌─ FIRE Progress ─────────┐ │
│          │  │ Rp 4.200.000    │ │ ████████░░ 68%          │ │
│          │  └─────────────────┘ │ FI in 8.2 years         │ │
│          │                      └─────────────────────────┘ │
│          │  Recent Transactions          AI Insights        │
│          │  ┌────────────────────┐  ┌─────────────────────┐ │
│          │  │ 🍔 Warung -45k    │  │ ⚠️ Makan naik 23%   │ │
│          │  │ 💰 Gaji +15jt     │  │ 💡 Kurangi sub 2x   │ │
│          │  └────────────────────┘  └─────────────────────┘ │
└──────────┴───────────────────────────────────────────────────┘
```

---

## 2. Budget (`/budget`)

```
┌──────────────────────────────────────────────────────────────┐
│ Budget — Juni 2026          [Zero-Based ▼]  [◀ Jun ▶]      │
├──────────────────────────────────────────────────────────────┤
│ To Be Budgeted: Rp 0 ✓     Income: Rp 15.000.000             │
├──────────────────────────────────────────────────────────────┤
│ FIXED (Rp 8.500.000)                                         │
│ ├─ 🏠 Sewa/KPR      Rp 4.000.000 / 4.000.000  ████████ 100%│
│ ├─ ⚡ Utilities      Rp   800.000 /   750.000  ███████░  94%│
│ └─ 📱 BPJS           Rp   150.000 /   150.000  ████████ 100%│
│ FLEXIBLE (Rp 3.500.000)                                      │
│ ├─ 🍔 Makan          Rp 2.000.000 / 1.850.000  ███████░  93%│
│ ├─ 🚗 Transport      Rp 1.000.000 /   620.000  █████░░░  62%│
│ └─ 🎬 Hiburan        Rp   500.000 /   480.000  ███████░  96%│
├──────────────────────────────────────────────────────────────┤
│ [Sankey Cash Flow Diagram — income → categories → savings]   │
└──────────────────────────────────────────────────────────────┘
```

---

## 3. FIRE Planner (`/fire`)

```
┌──────────────────────────────────────────────────────────────┐
│ FIRE Planner                    [Run Simulation ▶]           │
├──────────────────────────────────────────────────────────────┤
│ Target: Rp 3.750.000.000    Withdrawal: 4%    Age: 45       │
│ Current NW: Rp 245.000.000   Savings Rate: 32%              │
├──────────────────────────────────────────────────────────────┤
│ ┌── Monte Carlo ──────────┐  ┌── Stress Tests ────────────┐ │
│ │ Success Rate: 87%         │  │ Market Crash -30%: 72%     │ │
│ │ Median FI: Aug 2034     │  │ Job Loss 6mo: 81%          │ │
│ │ P10/P90: 2031/2039      │  │ Inflation +5%: 79%         │ │
│ └───────────────────────────┘  └────────────────────────────┘ │
│ ┌── Projection Chart (monthly net worth to FI) ─────────────┐ │
│ │  📈 with confidence bands                                  │ │
│ └────────────────────────────────────────────────────────────┘ │
│ What-If Playground                                           │
│ Retirement Age [━━●━━] 45    Savings Rate [━━━●━] 32%       │
│ Return Assumption [━━●━━] 8%  Monthly Expense [━━━●] 12.5jt  │
└──────────────────────────────────────────────────────────────┘
```

---

## 4. Agent Settings (`/settings/agents`)

```
┌──────────────────────────────────────────────────────────────┐
│ AI Agent Connections                                         │
├──────────────────────────────────────────────────────────────┤
│ Connect Claude, Cursor, or Codex to your FinFreedom data.   │
│                                                              │
│ [+ Create New Agent Token]                                   │
├──────────────────────────────────────────────────────────────┤
│ Active Tokens                                                │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ Claude Desktop    finance:read,write  Exp: 90 days     │  │
│ │ Last used: 2 hours ago                    [Revoke]     │  │
│ └────────────────────────────────────────────────────────┘  │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ Cursor Agent      finance:read only   Exp: 30 days     │  │
│ │ Last used: never                          [Revoke]     │  │
│ └────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│ MCP Connection Config (copy to Claude Desktop)               │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ { "mcpServers": { "finfreedom": { ... } } }            │  │
│ └────────────────────────────────────────────────────────┘  │
│ [Copy Config]                                                │
├──────────────────────────────────────────────────────────────┤
│ Pending Confirmations (2)                                    │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ create_transaction: Rp 150.000 — Tokopedia             │  │
│ │ Agent: Claude Desktop          [Approve] [Reject]    │  │
│ └────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│ Audit Log                                                    │
│ │ 14:32 list_transactions — success — 42 rows              │  │
│ │ 14:31 get_net_worth — success                            │  │
│ │ 14:30 create_transaction — pending_confirmation        │  │
└──────────────────────────────────────────────────────────────┘
```
