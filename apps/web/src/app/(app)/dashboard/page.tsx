import { getSession } from "@/lib/auth";

import { redirect } from "next/navigation";

import { prisma } from "@finfreedom/database";

import { getNetWorth, getCashflow } from "@/lib/services/finance";

import { getSafeToSpend } from "@/lib/services/budget";

import { getFireProjection } from "@/lib/services/fire";

import { detectAnomalies } from "@/lib/services/reports";

import { formatPercent, cn } from "@/lib/utils";

import { Card, ProgressBar, PageHeader } from "@/components/ui";
import { InfoBanner } from "@/components/ui/feature-status";

import { StatTile, CashFlowRow, MoneyAmount } from "@/components/ui/money";

import {

  Wallet,

  TrendingUp,

  PiggyBank,

  Flame,

  AlertTriangle,

  ArrowUpRight,

  ArrowDownRight,

  Minus,

} from "lucide-react";



export default async function DashboardPage() {

  const session = await getSession();

  if (!session) redirect("/login");



  const now = new Date();

  const year = now.getFullYear();

  const month = now.getMonth() + 1;



  const [netWorth, cashflow, safeToSpend, fire, recentTx, anomalies, user, accountCount, txCount] = await Promise.all([

    getNetWorth(session.userId),

    getCashflow(session.userId, year, month),

    getSafeToSpend(session.userId),

    getFireProjection(session.userId),

    prisma.transaction.findMany({

      where: { userId: session.userId },

      orderBy: { date: "desc" },

      take: 5,

      include: { category: true, account: true },

    }),

    detectAnomalies(session.userId),

    prisma.user.findUnique({ where: { id: session.userId }, select: { name: true } }),

    prisma.account.count({ where: { userId: session.userId, isArchived: false } }),

    prisma.transaction.count({ where: { userId: session.userId } }),

  ]);



  const monthLabel = now.toLocaleDateString("id-ID", { month: "long", year: "numeric" });

  const greeting = user?.name?.split(" ")[0] || "there";



  const isNewUser = accountCount === 0 || txCount === 0;

  return (

    <div className="w-full min-w-0 overflow-x-hidden">

      {isNewUser && (
        <InfoBanner className="mb-4">
          Akun Anda masih kosong. Mulai dengan{" "}
          <a href="/accounts" className="font-medium text-emerald-700 underline">buat akun</a>, lalu{" "}
          <a href="/transactions?add=1" className="font-medium text-emerald-700 underline">catat transaksi pertama</a>.
          Semua angka di dashboard dihitung dari data yang Anda input — tidak ada data demo.
        </InfoBanner>
      )}

      {/* Mobile greeting */}

      <div className="mb-4 lg:hidden">

        <p className="text-sm text-slate-500">Halo, {greeting} 👋</p>

        <p className="text-xs text-slate-400">{monthLabel}</p>

      </div>



      <PageHeader

        title="Dashboard"

        description={`Ringkasan keuangan — ${monthLabel}`}

        className="hidden lg:flex"

      />



      {/* Hero net worth — mobile */}

      <div className="mb-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-5 text-white shadow-lg shadow-emerald-600/20 lg:hidden">

        <p className="text-xs font-medium uppercase tracking-wider text-emerald-100">Net Worth</p>

        <p className="mt-1 text-2xl font-bold leading-tight">

          <MoneyAmount amount={netWorth.total} className="text-white" compactClassName="text-white" fullClassName="text-white" />

        </p>

        <div className="mt-3 flex gap-4 text-xs text-emerald-100">

          <span>Aset <MoneyAmount amount={netWorth.assets} compactClassName="text-emerald-50" fullClassName="text-emerald-50" /></span>

          <span>Utang <MoneyAmount amount={netWorth.liabilities} compactClassName="text-emerald-50" fullClassName="text-emerald-50" /></span>

        </div>

      </div>



      {/* Stats grid */}

      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:mb-8 lg:grid-cols-4 lg:gap-4">

        <StatTile

          label="Net Worth"

          amount={netWorth.total}

          icon={<Wallet className="h-4 w-4 sm:h-5 sm:w-5" />}

          accent="emerald"

          className="hidden lg:block"

        />

        <StatTile

          label="Savings Rate"

          value={formatPercent(cashflow.savingsRate)}

          change="Bulan ini"

          icon={<TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />}

          accent="blue"

        />

        <StatTile

          label="Safe to Spend"

          amount={safeToSpend.safeToSpend}

          change={`${safeToSpend.daysRemaining} hari lagi`}

          icon={<PiggyBank className="h-4 w-4 sm:h-5 sm:w-5" />}

          accent="amber"

        />

        <StatTile

          label="FIRE"

          value={fire ? formatPercent(fire.progress) : "—"}

          change={fire ? `Target ~${fire.estimatedFIYear}` : "Atur plan"}

          icon={<Flame className="h-4 w-4 sm:h-5 sm:w-5" />}

          accent="violet"

        />

      </div>



      {/* Cash flow */}

      <Card title="Cash Flow Bulan Ini" className="mb-5 lg:mb-8">

        <div className="flex flex-col gap-2 sm:grid sm:grid-cols-3 sm:gap-3">

          <CashFlowRow

            label="Pemasukan"

            amount={cashflow.income}

            variant="income"

            icon={<ArrowUpRight className="h-4 w-4 text-emerald-600" />}

          />

          <CashFlowRow

            label="Pengeluaran"

            amount={cashflow.expense}

            variant="expense"

            icon={<ArrowDownRight className="h-4 w-4 text-red-500" />}

          />

          <CashFlowRow

            label="Net Savings"

            amount={cashflow.net}

            variant="neutral"

            icon={<Minus className="h-4 w-4 text-slate-500" />}

          />

        </div>

      </Card>



      {/* FIRE — mobile compact */}

      {fire && (

        <Card title="FIRE Progress" className="mb-5 lg:hidden">

          <ProgressBar value={fire.progress} className="mb-3 h-2.5" />

          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">

            <MoneyAmount amount={fire.currentNetWorth} />

            <span className="font-medium text-violet-600">{formatPercent(fire.progress)}</span>

            <MoneyAmount amount={fire.fireNumber} />

          </div>

          <div className="mt-3 rounded-xl bg-violet-50 px-3 py-2.5 ring-1 ring-violet-100">

            <p className="text-[11px] text-violet-600">Monte Carlo Success</p>

            <p className="text-lg font-bold text-violet-700">{fire.monteCarlo.successRate.toFixed(0)}%</p>

          </div>

        </Card>

      )}



      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">

        {fire && (

          <Card title="FIRE Progress" className="hidden lg:block">

            <div className="space-y-3">

              <ProgressBar value={fire.progress} className="h-3" />

              <div className="flex justify-between gap-2 text-sm">

                <MoneyAmount amount={fire.currentNetWorth} className="text-slate-500" />

                <MoneyAmount amount={fire.fireNumber} className="font-medium text-slate-700" />

              </div>

              <div className="rounded-xl bg-violet-50 px-4 py-3 ring-1 ring-violet-100">

                <p className="text-xs text-violet-600">Monte Carlo Success Rate</p>

                <p className="text-2xl font-bold text-violet-700">{fire.monteCarlo.successRate.toFixed(0)}%</p>

              </div>

            </div>

          </Card>

        )}



        <Card title="Transaksi Terbaru" className="lg:col-span-2">

          <div className="divide-y divide-slate-100">

            {recentTx.length === 0 ? (

              <p className="py-4 text-center text-sm text-slate-400">Belum ada transaksi.</p>

            ) : (

              recentTx.map((tx) => (

                <div key={tx.id} className="flex items-center justify-between gap-2 py-3">

                  <div className="flex min-w-0 flex-1 items-center gap-2.5">

                    <div

                      className={cn(

                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm",

                        tx.type === "INCOME" ? "bg-emerald-50" : "bg-slate-50"

                      )}

                    >

                      {tx.category?.icon || (tx.type === "INCOME" ? "💰" : "💸")}

                    </div>

                    <div className="min-w-0">

                      <p className="truncate text-sm font-medium text-slate-900">

                        {tx.payee || tx.category?.name || "—"}

                      </p>

                      <p className="truncate text-xs text-slate-400">

                        {tx.account.name} · {new Date(tx.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}

                      </p>

                    </div>

                  </div>

                  <span

                    className={cn(

                      "shrink-0 text-sm font-semibold tabular-nums",

                      tx.type === "INCOME" ? "text-emerald-600" : "text-slate-800"

                    )}

                  >

                    {tx.type === "INCOME" ? "+" : "−"}

                    <MoneyAmount amount={tx.amount} />

                  </span>

                </div>

              ))

            )}

          </div>

        </Card>

      </div>



      {/* Insights */}

      <Card title="Insights Keuangan" className="mt-5 lg:mt-6">

        <p className="mb-3 text-xs text-slate-400">
          Deteksi anomali berbasis aturan (bukan AI) — membandingkan pengeluaran bulan ini dengan rata-rata 3 bulan terakhir.
        </p>

        {anomalies.length === 0 ? (

          <div className="flex flex-col items-center justify-center py-6 text-center sm:py-8">

            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50">

              <TrendingUp className="h-5 w-5 text-emerald-500" />

            </div>

            <p className="text-sm font-medium text-slate-700">Keuangan terkendali</p>

            <p className="mt-1 text-xs text-slate-400">Tidak ada anomali bulan ini.</p>

          </div>

        ) : (

          <div className="space-y-2">

            {anomalies.slice(0, 3).map((a, i) => (

              <div key={i} className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-3 py-2.5 ring-1 ring-amber-100 sm:gap-3 sm:px-4 sm:py-3">

                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />

                <p className="text-sm text-amber-800">{a.message}</p>

              </div>

            ))}

          </div>

        )}

      </Card>

    </div>

  );

}

