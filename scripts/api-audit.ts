/**
 * FinFreedom API Integration Test Suite
 * Run: npx tsx scripts/api-audit.ts
 */
const BASE = process.env.API_BASE || "http://localhost:3000";

interface TestResult {
  name: string;
  status: "PASS" | "FAIL" | "WARN";
  detail?: string;
}

const results: TestResult[] = [];
let cookie = "";
const testEmail = `audit-${Date.now()}@test.local`;
const testPassword = "auditTest123456";

function pass(name: string, detail?: string) {
  results.push({ name, status: "PASS", detail });
}
function fail(name: string, detail?: string) {
  results.push({ name, status: "FAIL", detail });
}
function warn(name: string, detail?: string) {
  results.push({ name, status: "WARN", detail });
}

async function req(
  method: string,
  path: string,
  body?: unknown,
  opts?: { auth?: boolean; raw?: boolean }
): Promise<{ status: number; data: unknown; headers: Headers }> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts?.auth !== false && cookie) headers["Cookie"] = cookie;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });

  const setCookie = res.headers.get("set-cookie");
  if (setCookie) {
    const match = setCookie.match(/finfreedom_session=([^;]+)/);
    if (match) cookie = `finfreedom_session=${match[1]}`;
  }

  let data: unknown;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  return { status: res.status, data, headers: res.headers };
}

async function run() {
  console.log("=== FinFreedom API Audit ===\n");
  console.log(`Base URL: ${BASE}\n`);

  // ── 1. Auth flows ──
  let r = await req("POST", "/api/v1/auth/register", {
    email: testEmail,
    password: testPassword,
    name: "Audit User",
  });
  r.status === 201 || r.status === 200 ? pass("Auth: Register new user") : fail("Auth: Register", `status ${r.status}`);

  r = await req("POST", "/api/v1/auth/login", { email: testEmail, password: testPassword });
  if (r.status === 200 && cookie) pass("Auth: Login");
  else fail("Auth: Login", `status ${r.status}, cookie=${!!cookie}`);

  r = await req("GET", "/api/v1/auth/session");
  const session = r.data as { authenticated?: boolean; user?: { email: string } };
  session?.authenticated && session.user?.email === testEmail
    ? pass("Auth: Session GET")
    : fail("Auth: Session GET", JSON.stringify(session));

  cookie = "";
  r = await req("GET", "/api/v1/accounts", undefined, { auth: false });
  r.status === 401 ? pass("Auth: Protected route rejects unauthenticated") : fail("Auth: Unauthenticated access", `status ${r.status}`);

  r = await req("POST", "/api/v1/auth/login", { email: testEmail, password: testPassword });
  r.status === 200 && cookie ? pass("Auth: Re-login after unauth test") : fail("Auth: Re-login", `status ${r.status}`);

  // ── 3. Accounts ──
  r = await req("GET", "/api/v1/accounts");
  const accounts = r.data as Array<{ id: string; name: string; balance: number }>;
  Array.isArray(accounts) ? pass("Accounts: List", `${accounts.length} accounts`) : fail("Accounts: List");

  r = await req("POST", "/api/v1/accounts", {
    name: "Audit Test Wallet",
    type: "CASH",
    openingBalance: 100_000,
  });
  const newAcc = r.data as { id?: string };
  r.status === 201 && newAcc.id ? pass("Accounts: Create") : fail("Accounts: Create", `status ${r.status}`);

  if (newAcc.id) {
    r = await req("GET", `/api/v1/accounts/${newAcc.id}`);
    r.status === 200 ? pass("Accounts: Get by ID") : fail("Accounts: Get by ID");

    r = await req("PATCH", `/api/v1/accounts/${newAcc.id}`, { name: "Audit Wallet Updated" });
    r.status === 200 ? pass("Accounts: Update") : fail("Accounts: Update");

    r = await req("POST", `/api/v1/accounts/${newAcc.id}/reconcile`, { balance: 150_000 });
    r.status === 200 ? pass("Accounts: Reconcile") : fail("Accounts: Reconcile", `status ${r.status}`);
  }

  // ── 4. Categories ──
  r = await req("GET", "/api/v1/categories");
  const catsRaw = r.data;
  const cats = (Array.isArray(catsRaw) ? catsRaw : []) as Array<{ id: string; name: string }>;
  Array.isArray(catsRaw) && cats.length > 0 ? pass("Categories: List (flat)", `${cats.length} categories`) : fail("Categories: List", `got ${typeof catsRaw}`);

  const expenseCat = cats.find((c) => c.name === "Makan & Minum");
  const incomeCat = cats.find((c) => c.name === "Gaji");

  // ── 5. Transactions ──
  const bankAcc = accounts.find((a) => a.name.includes("BCA") || a.name.includes("Tabungan")) || accounts[0];

  r = await req("POST", "/api/v1/transactions", {
    accountId: bankAcc?.id || newAcc.id,
    categoryId: expenseCat?.id,
    type: "EXPENSE",
    amount: 25_000,
    date: new Date().toISOString().split("T")[0],
    payee: "Audit Test Expense",
  });
  const newTx = r.data as { id?: string };
  r.status === 201 && newTx.id ? pass("Transactions: Create expense") : fail("Transactions: Create", `status ${r.status}`);

  r = await req("GET", "/api/v1/transactions?search=Audit");
  const txList = r.data as { transactions?: unknown[] };
  txList.transactions && txList.transactions.length > 0 ? pass("Transactions: Search") : fail("Transactions: Search");

  // Reject absurd amount
  r = await req("POST", "/api/v1/transactions", {
    accountId: bankAcc?.id,
    type: "EXPENSE",
    amount: 999_999_999_999,
    date: new Date().toISOString().split("T")[0],
    payee: "Absurd amount test",
  });
  r.status >= 400 ? pass("Transactions: Reject absurd amount") : warn("Transactions: Absurd amount accepted", `status ${r.status} — should validate`);

  if (newTx.id) {
    r = await req("PATCH", `/api/v1/transactions/${newTx.id}`, { payee: "Updated Audit Expense" });
    r.status === 200 ? pass("Transactions: Update") : fail("Transactions: Update");

    r = await req("DELETE", `/api/v1/transactions/${newTx.id}`);
    r.status === 200 ? pass("Transactions: Delete") : fail("Transactions: Delete");
  }

  // ── 6. Budget ──
  const now = new Date();
  r = await req("GET", `/api/v1/budget?year=${now.getFullYear()}&month=${now.getMonth() + 1}`);
  const budget = r.data as { income?: number; categories?: unknown[] };
  budget.income !== undefined ? pass("Budget: GET status", `income=${budget.income}`) : fail("Budget: GET");

  r = await req("GET", "/api/v1/budget?view=safe-to-spend");
  const safe = r.data as { safeToSpend?: number };
  safe.safeToSpend !== undefined ? pass("Budget: Safe to spend") : fail("Budget: Safe to spend");

  r = await req("PUT", "/api/v1/budget", {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    method: "FLEX",
    income: 15_000_000,
  });
  r.status === 200 ? pass("Budget: Update method") : fail("Budget: Update", `status ${r.status}`);

  r = await req("GET", "/api/v1/budget?view=cashflow");
  r.status === 200 ? pass("Budget: Cashflow view") : fail("Budget: Cashflow view");

  // ── 7. Goals ──
  r = await req("GET", "/api/v1/goals");
  Array.isArray(r.data) ? pass("Goals: List", `${(r.data as unknown[]).length} goals`) : fail("Goals: List");

  r = await req("GET", "/api/v1/goals?view=debts");
  const debts = r.data as { debts?: unknown[] };
  debts.debts !== undefined ? pass("Goals: Debts view", `${debts.debts?.length} debts`) : fail("Goals: Debts view");

  r = await req("POST", "/api/v1/goals", {
    name: "Audit Goal",
    type: "SAVINGS",
    targetAmount: 10_000_000,
    currentAmount: 1_000_000,
  });
  const newGoal = r.data as { id?: string };
  r.status === 201 && newGoal.id ? pass("Goals: Create") : fail("Goals: Create");

  await req("POST", "/api/v1/goals", {
    name: "Audit Debt",
    type: "DEBT",
    targetAmount: 5_000_000,
    currentAmount: 0,
    interestRate: 12,
    minimumPayment: 200_000,
  });

  r = await req("POST", "/api/v1/goals", {
    action: "debt-simulator",
    extraPayment: 500_000,
  });
  const sim = r.data as { snowball?: { monthsToPayoff: number } };
  sim.snowball ? pass("Goals: Debt simulator") : fail("Goals: Debt simulator", JSON.stringify(sim));

  // ── 8. FIRE ──
  r = await req("GET", "/api/v1/fire/plan");
  r.status === 200 ? pass("FIRE: Get plan") : fail("FIRE: Get plan");

  r = await req("POST", "/api/v1/fire/plan", { action: "monte-carlo" });
  const mc = r.data as { successRate?: number };
  mc.successRate !== undefined ? pass("FIRE: Monte Carlo") : fail("FIRE: Monte Carlo");

  r = await req("POST", "/api/v1/fire/plan", { action: "stress-test" });
  r.status === 200 ? pass("FIRE: Stress test") : fail("FIRE: Stress test");

  // ── 9. Investments ──
  r = await req("GET", "/api/v1/investments/holdings");
  const portfolio = r.data as { holdings?: unknown[]; totalValue?: number };
  portfolio.holdings !== undefined ? pass("Investments: Portfolio", `value=${portfolio.totalValue}`) : fail("Investments: Portfolio");

  // ── 10. Reports ──
  r = await req("GET", "/api/v1/reports?type=income-statement");
  r.status === 200 ? pass("Reports: Income statement") : fail("Reports: Income statement");

  r = await req("GET", "/api/v1/reports?type=anomalies");
  r.status === 200 ? pass("Reports: Anomalies") : fail("Reports: Anomalies");

  r = await req("GET", "/api/v1/dashboard/summary");
  r.status === 200 ? pass("Dashboard: Summary") : fail("Dashboard: Summary");

  // ── 11. Indonesia features ──
  r = await req("GET", "/api/v1/id?type=zakat");
  r.status === 200 ? pass("ID: Zakat calculator") : fail("ID: Zakat");

  r = await req("GET", "/api/v1/id?type=tax");
  r.status === 200 ? pass("ID: Tax summary") : fail("ID: Tax");

  r = await req("GET", "/api/v1/id?type=bpjs");
  const bpjs = r.data as { monthlySalary?: number; total?: number };
  bpjs.monthlySalary !== undefined && bpjs.total !== undefined
    ? pass("ID: BPJS", `salary=${bpjs.monthlySalary}`)
    : fail("ID: BPJS", JSON.stringify(bpjs));

  // ── 12. Bills ──
  r = await req("GET", "/api/v1/bills");
  Array.isArray(r.data) ? pass("Bills: List") : fail("Bills: List");

  r = await req("POST", "/api/v1/bills", {
    name: "Audit Subscription",
    amount: 99_000,
    dueDay: 1,
    isSubscription: true,
  });
  r.status === 201 ? pass("Bills: Create") : fail("Bills: Create");

  // ── 13. Bank sync ──
  r = await req("GET", "/api/v1/bank-sync?view=providers");
  r.status === 200 ? pass("Bank sync: Providers list") : fail("Bank sync: Providers");

  // ── 14. Agents ──
  r = await req("GET", "/api/v1/agents/tokens");
  r.status === 200 ? pass("Agents: List tokens") : fail("Agents: List tokens");

  // ── 15. Household / islamic mode ──
  r = await req("PATCH", "/api/v1/household", { islamicMode: true });
  r.status === 200 ? pass("Settings: Islamic mode toggle") : fail("Settings: Islamic mode");

  // ── 16. Recurring & Rules ──
  r = await req("GET", "/api/v1/recurring");
  r.status === 200 ? pass("Recurring: List") : fail("Recurring: List");

  r = await req("GET", "/api/v1/rules");
  r.status === 200 ? pass("Rules: List") : fail("Rules: List");

  // ── 17. Invalid routes ──
  r = await req("GET", "/api/v1/nonexistent");
  r.status === 404 ? pass("Error: 404 for unknown route") : warn("Error: Unknown route", `status ${r.status}`);

  r = await req("GET", "/api/v1/id?type=invalid");
  r.status === 400 ? pass("Error: Invalid ID type rejected") : warn("Error: Invalid ID type", `status ${r.status}`);

  // ── Cleanup test account ──
  if (newAcc.id) {
    await req("DELETE", `/api/v1/accounts/${newAcc.id}`);
  }
  if (newGoal.id) {
    await req("DELETE", `/api/v1/goals/${newGoal.id}`);
  }

  // ── Summary ──
  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  const warned = results.filter((r) => r.status === "WARN").length;

  console.log("\n--- Results ---");
  for (const t of results) {
    const icon = t.status === "PASS" ? "✓" : t.status === "FAIL" ? "✗" : "⚠";
    console.log(`${icon} [${t.status}] ${t.name}${t.detail ? ` — ${t.detail}` : ""}`);
  }

  console.log(`\nTotal: ${results.length} | PASS: ${passed} | FAIL: ${failed} | WARN: ${warned}`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
