"use client";

import { useEffect, useState, useCallback } from "react";
import { formatPercent } from "@/lib/utils";
import { Card, Button, Select, ProgressBar, Badge, PageHeader } from "@/components/ui";
import { MoneyAmount } from "@/components/ui/money";
import { InfoBanner } from "@/components/ui/feature-status";
import {
  IMPLEMENTED_BUDGET_METHODS,
  BUDGET_METHOD_LABELS,
  BUDGET_METHOD_DESCRIPTIONS,
  ROADMAP_FEATURES,
  type ImplementedBudgetMethod,
} from "@/lib/constants";

interface BudgetCategory {
  categoryId: string;
  name: string;
  icon: string | null;
  flexBucket: string | null;
  allocated: number;
  spent: number;
  remaining: number;
  percentUsed: number;
}

export default function BudgetPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [method, setMethod] = useState<ImplementedBudgetMethod>("FLEX");
  const [budget, setBudget] = useState<{
    categories: BudgetCategory[];
    income: number;
    totalAllocated: number;
    totalSpent: number;
    unallocated?: number;
    method?: string;
  } | null>(null);
  const [safeToSpend, setSafeToSpend] = useState<{ safeToSpend: number; dailyBudget: number } | null>(null);

  const load = useCallback(async () => {
    const [budgetRes, safeRes] = await Promise.all([
      fetch(`/api/v1/budget?year=${year}&month=${month}`),
      fetch("/api/v1/budget?view=safe-to-spend"),
    ]);
    const budgetData = await budgetRes.json();
    setBudget(budgetData);
    if (
      budgetData.method &&
      IMPLEMENTED_BUDGET_METHODS.includes(budgetData.method as ImplementedBudgetMethod)
    ) {
      setMethod(budgetData.method as ImplementedBudgetMethod);
    }
    setSafeToSpend(await safeRes.json());
  }, [year, month]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleMethodChange(newMethod: string) {
    if (!IMPLEMENTED_BUDGET_METHODS.includes(newMethod as ImplementedBudgetMethod)) return;
    const typed = newMethod as ImplementedBudgetMethod;
    setMethod(typed);
    await fetch("/api/v1/budget", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        year,
        month,
        method: typed,
        income: budget?.income ?? 0,
      }),
    });
    load();
  }

  const buckets = ["FIXED", "FLEXIBLE", "NON_MONTHLY"] as const;
  const hasCategories = (budget?.categories.length ?? 0) > 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Budget"
        description={new Date(year, month - 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
        action={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select
              value={method}
              onChange={(e) => handleMethodChange(e.target.value)}
              className="min-w-[140px] flex-1 sm:flex-none"
            >
              {IMPLEMENTED_BUDGET_METHODS.map((m) => (
                <option key={m} value={m}>
                  {BUDGET_METHOD_LABELS[m]}
                </option>
              ))}
            </Select>
            <Button variant="secondary" onClick={() => setMonth((m) => (m === 1 ? (setYear((y) => y - 1), 12) : m - 1))}>
              ◀
            </Button>
            <Button variant="secondary" onClick={() => setMonth((m) => (m === 12 ? (setYear((y) => y + 1), 1) : m + 1))}>
              ▶
            </Button>
          </div>
        }
      />

      <InfoBanner>{BUDGET_METHOD_DESCRIPTIONS[method]}</InfoBanner>

      {safeToSpend && (
        <Card title="Safe to Spend">
          <p className="text-xl font-bold text-emerald-600 sm:text-3xl">
            <MoneyAmount amount={safeToSpend.safeToSpend} />
          </p>
          <p className="text-sm text-slate-500">
            <MoneyAmount amount={safeToSpend.dailyBudget} />/hari tersisa
          </p>
        </Card>
      )}

      {budget && (
        <>
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            <Card>
              <p className="text-sm text-slate-500">Pendapatan</p>
              <p className="text-lg font-bold sm:text-xl">
                <MoneyAmount amount={budget.income} />
              </p>
              {budget.income === 0 && (
                <p className="mt-1 text-xs text-slate-400">Isi dari transaksi pemasukan bulan ini</p>
              )}
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Dialokasikan</p>
              <p className="text-lg font-bold sm:text-xl">
                <MoneyAmount amount={budget.totalAllocated} />
              </p>
            </Card>
            <Card>
              <p className="text-sm text-slate-500">Terpakai</p>
              <p className="text-lg font-bold text-red-500 sm:text-xl">
                <MoneyAmount amount={budget.totalSpent} />
              </p>
            </Card>
          </div>

          {method === "ZERO_BASED" && budget.unallocated !== undefined && budget.unallocated !== 0 && (
            <InfoBanner>
              Sisa belum dialokasikan: <MoneyAmount amount={budget.unallocated} /> — zero-based budget
              mengharuskan semua pendapatan teralokasi.
            </InfoBanner>
          )}

          {!hasCategories && (
            <Card>
              <p className="py-6 text-center text-sm text-slate-500">
                Belum ada kategori pengeluaran. Tambahkan transaksi atau pastikan kategori default sudah
                tersedia.
              </p>
            </Card>
          )}

          {buckets.map((bucket) => {
            const items = budget.categories.filter(
              (c) => c.flexBucket === bucket || (!c.flexBucket && bucket === "FLEXIBLE")
            );
            if (items.length === 0) return null;
            return (
              <Card key={bucket} title={bucket.replace("_", " ")}>
                <div className="space-y-4">
                  {items.map((cat) => (
                    <div key={cat.categoryId}>
                      <div className="mb-1 flex justify-between gap-2 text-sm">
                        <span className="truncate">
                          {cat.icon} {cat.name}
                        </span>
                        <span className="shrink-0 text-xs sm:text-sm">
                          <MoneyAmount amount={cat.spent} /> / <MoneyAmount amount={cat.allocated} />
                        </span>
                      </div>
                      <ProgressBar value={cat.percentUsed} />
                      {cat.percentUsed > 100 && (
                        <div className="mt-1">
                          <Badge variant="danger">Over budget</Badge>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </>
      )}

      <InfoBanner>
        <strong>{ROADMAP_FEATURES.aiAdaptiveBudget.title}</strong> —{" "}
        {ROADMAP_FEATURES.aiAdaptiveBudget.description}
      </InfoBanner>
    </div>
  );
}
