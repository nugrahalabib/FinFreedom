"use client";

import { useEffect, useState } from "react";
import { formatIDR, formatPercent } from "@/lib/utils";
import { Card, Button, Input, ProgressBar } from "@/components/ui";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function FirePage() {
  const [data, setData] = useState<{
    plan: Record<string, number>;
    currentNetWorth: number;
    fireNumber: number;
    progress: number;
    monteCarlo: { successRate: number; medianYears: number; p10Years: number; p90Years: number; projections: number[][] };
    stressTests: { name: string; successRate: number; medianYears: number }[];
    estimatedFIYear: number;
  } | null>(null);

  async function load() {
    const res = await fetch("/api/v1/fire/plan");
    setData(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function runStressTest() {
    const res = await fetch("/api/v1/fire/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "stress-test" }),
    });
    const result = await res.json();
    if (data) setData({ ...data, stressTests: result });
  }

  if (!data) return <div className="p-8">Loading...</div>;

  const chartData = data.monteCarlo.projections[0]?.map((v, i) => ({
    year: new Date().getFullYear() + i,
    netWorth: v,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">FIRE Planner</h1>
          <p className="text-slate-500">Financial Independence, Retire Early</p>
        </div>
        <Button variant="secondary" onClick={runStressTest}>Jalankan Stress Test</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-sm text-slate-500">FIRE Number</p><p className="text-xl font-bold">{formatIDR(data.fireNumber)}</p></Card>
        <Card><p className="text-sm text-slate-500">Success Rate</p><p className="text-xl font-bold text-emerald-600">{data.monteCarlo.successRate.toFixed(0)}%</p></Card>
        <Card><p className="text-sm text-slate-500">Median FI</p><p className="text-xl font-bold">{data.estimatedFIYear}</p></Card>
        <Card><p className="text-sm text-slate-500">Progress</p><p className="text-xl font-bold">{formatPercent(data.progress)}</p></Card>
      </div>

      <Card title="FIRE Progress">
        <ProgressBar value={data.progress} className="mb-2 h-3" />
        <p className="text-sm text-slate-500">{formatIDR(data.currentNetWorth)} dari {formatIDR(data.fireNumber)}</p>
      </Card>

      <Card title="Proyeksi Net Worth">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis tickFormatter={(v) => `${(v / 1e9).toFixed(1)}M`} />
            <Tooltip formatter={(v: number) => formatIDR(v)} />
            <Line type="monotone" dataKey="netWorth" stroke="#059669" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Monte Carlo (1000 simulasi)">
          <div className="space-y-2 text-sm">
            <p>Median: <strong>{data.monteCarlo.medianYears.toFixed(1)} tahun</strong></p>
            <p>P10 (optimis): <strong>{data.monteCarlo.p10Years.toFixed(1)} tahun</strong></p>
            <p>P90 (pesimis): <strong>{data.monteCarlo.p90Years.toFixed(1)} tahun</strong></p>
          </div>
        </Card>

        <Card title="Stress Tests">
          <div className="space-y-3">
            {data.stressTests.map((t) => (
              <div key={t.name} className="flex justify-between border-b pb-2 last:border-0">
                <span className="text-sm">{t.name}</span>
                <span className="text-sm font-medium">{t.successRate.toFixed(0)}% · {t.medianYears.toFixed(1)}th</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
