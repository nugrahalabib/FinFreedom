"use client";

import { useEffect, useState } from "react";
import { formatIDR, formatPercent } from "@/lib/utils";
import { Card, Button } from "@/components/ui";

export default function ReportsPage() {
  const [report, setReport] = useState<{
    income: number;
    expense: number;
    net: number;
    savingsRate: number;
    expenseBreakdown: Array<{ name: string; amount: number; percent: number }>;
  } | null>(null);
  const [anomalies, setAnomalies] = useState<Array<{ message: string }>>([]);

  async function load() {
    const now = new Date();
    const [reportRes, anomalyRes] = await Promise.all([
      fetch(`/api/v1/reports?type=income-statement&year=${now.getFullYear()}&month=${now.getMonth() + 1}`),
      fetch("/api/v1/reports?type=anomalies"),
    ]);
    setReport(await reportRes.json());
    setAnomalies(await anomalyRes.json());
  }

  useEffect(() => { load(); }, []);

  function exportCSV() {
    window.open("/api/v1/reports?format=csv", "_blank");
  }

  if (!report) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Laporan & Analitik</h1>
          <p className="text-slate-500">Income statement dan deteksi anomali</p>
        </div>
        <Button variant="secondary" onClick={exportCSV}>Export CSV</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-sm text-slate-500">Pemasukan</p><p className="text-xl font-bold text-emerald-600">{formatIDR(report.income)}</p></Card>
        <Card><p className="text-sm text-slate-500">Pengeluaran</p><p className="text-xl font-bold text-red-500">{formatIDR(report.expense)}</p></Card>
        <Card><p className="text-sm text-slate-500">Net</p><p className="text-xl font-bold">{formatIDR(report.net)}</p></Card>
        <Card><p className="text-sm text-slate-500">Savings Rate</p><p className="text-xl font-bold">{formatPercent(report.savingsRate)}</p></Card>
      </div>

      <Card title="Expense Breakdown">
        <div className="space-y-3">
          {report.expenseBreakdown.map((item) => (
            <div key={item.name}>
              <div className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>{formatIDR(item.amount)} ({formatPercent(item.percent)})</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${item.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Anomaly Detection">
        {anomalies.length === 0 ? (
          <p className="text-sm text-slate-500">Tidak ada anomali.</p>
        ) : (
          <ul className="space-y-2">
            {anomalies.map((a, i) => (
              <li key={i} className="rounded-lg bg-amber-50 p-3 text-sm dark:bg-amber-900/20">{a.message}</li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
