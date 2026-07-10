"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/utils";
import { Card, Button, Input, Select } from "@/components/ui";

export default function BillsPage() {
  const [bills, setBills] = useState<Array<{ id: string; name: string; amount: number; dueDay: number; frequency: string; isSubscription: boolean; nextDueDate: string }>>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", amount: "", dueDay: "1", frequency: "MONTHLY", isSubscription: false });

  async function load() {
    const res = await fetch("/api/v1/bills");
    setBills(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/v1/bills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: parseFloat(form.amount),
        dueDay: parseInt(form.dueDay),
        isSubscription: form.isSubscription,
      }),
    });
    setShowForm(false);
    load();
  }

  const totalMonthly = bills.reduce((s, b) => s + b.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tagihan & Langganan</h1>
          <p className="text-slate-500">Total bulanan: {formatIDR(totalMonthly)}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>+ Tagihan</Button>
      </div>

      {showForm && (
        <Card title="Tagihan Baru">
          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
            <Input label="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Jumlah" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            <Input label="Tanggal Jatuh Tempo (1-31)" type="number" min="1" max="31" value={form.dueDay} onChange={(e) => setForm({ ...form, dueDay: e.target.value })} />
            <Select label="Frekuensi" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
              <option value="WEEKLY">Mingguan</option>
              <option value="MONTHLY">Bulanan</option>
              <option value="QUARTERLY">Triwulan</option>
              <option value="YEARLY">Tahunan</option>
            </Select>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isSubscription} onChange={(e) => setForm({ ...form, isSubscription: e.target.checked })} />
              Langganan (Netflix, Spotify, dll)
            </label>
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bills.map((bill) => (
          <Card key={bill.id}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{bill.name}</p>
                <p className="text-xs text-slate-500">{bill.frequency} · Jatuh tempo tgl {bill.dueDay}</p>
              </div>
              {bill.isSubscription && <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700">Sub</span>}
            </div>
            <p className="mt-3 text-xl font-bold">{formatIDR(bill.amount)}</p>
            <p className="mt-1 text-xs text-slate-500">Next: {new Date(bill.nextDueDate).toLocaleDateString("id-ID")}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
