"use client";

import { useEffect, useState } from "react";
import { formatIDR, formatPercent } from "@/lib/utils";
import { Card, Button, Input, Select } from "@/components/ui";
import { InfoBanner } from "@/components/ui/feature-status";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = ["#059669", "#6366f1", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"];

export default function InvestmentsPage() {
  const [data, setData] = useState<{
    holdings: Array<{ id: string; symbol: string; name: string; assetClass: string; quantity: number; currentPrice: number; marketValue: number; gainLoss: number; gainLossPercent: number }>;
    totalValue: number;
    totalReturn: number;
    returnPercent: number;
    allocation: Array<{ assetClass: string; value: number; percent: number }>;
    estimatedAnnualFees: number;
    rebalanceAlerts: Array<{ assetClass: string; current: number; target: number; drift: number }>;
  } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ symbol: "", name: "", assetClass: "EQUITY", quantity: "", costBasis: "", currentPrice: "" });

  async function load() {
    const res = await fetch("/api/v1/investments/holdings");
    setData(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/v1/investments/holdings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        quantity: parseFloat(form.quantity),
        costBasis: parseFloat(form.costBasis),
        currentPrice: parseFloat(form.currentPrice),
      }),
    });
    setShowForm(false);
    load();
  }

  if (!data) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portofolio Investasi</h1>
          <p className="text-slate-500">Total: {formatIDR(data.totalValue)} · Return: {formatPercent(data.returnPercent)}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>+ Holding</Button>
      </div>

      <InfoBanner>
        Harga dan nilai pasar diinput manual oleh Anda. FinFreedom tidak terhubung ke feed pasar real-time
        (IDX, crypto exchange, dll.) — update harga saat ini secara berkala agar angka tetap akurat.
      </InfoBanner>

      {showForm && (
        <Card title="Tambah Holding">
          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-3">
            <Input label="Symbol" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} required />
            <Input label="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Select label="Asset Class" value={form.assetClass} onChange={(e) => setForm({ ...form, assetClass: e.target.value })}>
              {["EQUITY", "FIXED_INCOME", "CRYPTO", "CASH", "PROPERTY", "COMMODITY"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
            <Input label="Qty" type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
            <Input label="Cost Basis" type="number" value={form.costBasis} onChange={(e) => setForm({ ...form, costBasis: e.target.value })} required />
            <Input label="Harga Saat Ini" type="number" value={form.currentPrice} onChange={(e) => setForm({ ...form, currentPrice: e.target.value })} required />
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Asset Allocation">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.allocation} dataKey="value" nameKey="assetClass" cx="50%" cy="50%" outerRadius={80} label={({ assetClass, percent }) => `${assetClass} ${(percent * 100).toFixed(0)}%`}>
                {data.allocation.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => formatIDR(v)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Fee Analyzer">
          <p className="text-2xl font-bold">{formatIDR(data.estimatedAnnualFees)}</p>
          <p className="text-sm text-slate-500">Estimasi biaya tahunan</p>
          {data.rebalanceAlerts.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">Rebalance Alerts:</p>
              {data.rebalanceAlerts.map((a) => (
                <p key={a.assetClass} className="text-sm text-amber-600">{a.assetClass}: {a.current.toFixed(0)}% (target {a.target}%)</p>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Holdings">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Symbol</th>
              <th className="pb-2">Qty</th>
              <th className="pb-2">Value</th>
              <th className="pb-2 text-right">Gain/Loss</th>
            </tr>
          </thead>
          <tbody>
            {data.holdings.map((h) => (
              <tr key={h.id} className="border-b">
                <td className="py-2">{h.symbol} — {h.name}</td>
                <td>{h.quantity}</td>
                <td>{formatIDR(h.marketValue)}</td>
                <td className={`text-right ${h.gainLoss >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {formatPercent(h.gainLossPercent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
