"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/utils";
import { Card, Button, Input, Select } from "@/components/ui";

const ACCOUNT_TYPES = ["CASH", "BANK", "EWALLET", "CREDIT_CARD", "LOAN", "INVESTMENT", "ASSET", "LIABILITY"];

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Array<{ id: string; name: string; type: string; balance: number; institution: string | null }>>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", type: "BANK", institution: "", openingBalance: "" });

  async function load() {
    const res = await fetch("/api/v1/accounts");
    setAccounts(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/v1/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, openingBalance: parseFloat(form.openingBalance) || 0 }),
    });
    setShowForm(false);
    load();
  }

  const total = accounts.reduce((s, a) => s + a.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Akun Keuangan</h1>
          <p className="text-slate-500">Total: {formatIDR(total)}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>+ Akun Baru</Button>
      </div>

      {showForm && (
        <Card title="Tambah Akun">
          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
            <Input label="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Select label="Tipe" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {ACCOUNT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
            <Input label="Institusi" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
            <Input label="Saldo Awal" type="number" value={form.openingBalance} onChange={(e) => setForm({ ...form, openingBalance: e.target.value })} />
            <Button type="submit">Simpan</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accounts.map((acc) => (
          <Card key={acc.id}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{acc.name}</p>
                <p className="text-xs text-slate-500">{acc.type} {acc.institution && `· ${acc.institution}`}</p>
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold">{formatIDR(acc.balance)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
