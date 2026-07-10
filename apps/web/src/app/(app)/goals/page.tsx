"use client";

import { useEffect, useState } from "react";
import { formatIDR, formatPercent, formatDate } from "@/lib/utils";
import { Card, Button, Input, Select, ProgressBar, PageHeader } from "@/components/ui";
import { InfoBanner } from "@/components/ui/feature-status";

interface DebtItem {
  name: string;
  balance: number;
  interestRate: number;
  minimumPayment: number;
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<
    Array<{
      id: string;
      name: string;
      type: string;
      targetAmount: number;
      currentAmount: number;
      targetDate: string | null;
    }>
  >([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [extraPayment, setExtraPayment] = useState("");
  const [debtResult, setDebtResult] = useState<{
    debts: DebtItem[];
    extraPayment: number;
    snowball: { monthsToPayoff: number; totalInterest: number };
    avalanche: { monthsToPayoff: number; totalInterest: number };
  } | null>(null);
  const [form, setForm] = useState({ name: "", type: "SAVINGS", targetAmount: "", currentAmount: "0" });

  async function load() {
    const [goalsRes, debtsRes] = await Promise.all([
      fetch("/api/v1/goals"),
      fetch("/api/v1/goals?view=debts"),
    ]);
    setGoals(await goalsRes.json());
    const debtData = await debtsRes.json();
    setDebts(debtData.debts || []);
    if (debtData.suggestedExtraPayment) {
      setExtraPayment(String(debtData.suggestedExtraPayment));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/v1/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        targetAmount: parseFloat(form.targetAmount),
        currentAmount: parseFloat(form.currentAmount),
      }),
    });
    setShowForm(false);
    load();
  }

  async function runDebtSimulator() {
    const res = await fetch("/api/v1/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "debt-simulator",
        extraPayment: parseFloat(extraPayment) || 0,
      }),
    });
    const data = await res.json();
    if (res.ok) setDebtResult(data);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Goals & Utang"
        description="Target keuangan dan simulasi pelunasan utang"
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {debts.length > 0 && (
              <Button variant="secondary" className="w-full sm:w-auto" onClick={() => setShowSimulator(!showSimulator)}>
                Simulasi Utang
              </Button>
            )}
            <Button className="w-full sm:w-auto" onClick={() => setShowForm(!showForm)}>
              + Goal Baru
            </Button>
          </div>
        }
      />

      {debts.length > 0 && (
        <Card title="Utang Aktif" subtitle="Data dari goals tipe DEBT dan akun kredit/pinjaman">
          <InfoBanner className="mb-4">
            Suku bunga diambil dari goal utang (field interest) atau estimasi default 12%/tahun jika belum
            diisi. Simulasi ini perhitungan matematis — bukan rekomendasi keuangan.
          </InfoBanner>
          <div className="space-y-3">
            {debts.map((d) => (
              <div key={d.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{d.name}</p>
                  <p className="text-xs text-slate-500">
                    Bunga {d.interestRate}% · Min. {formatIDR(d.minimumPayment)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-red-600">{formatIDR(d.balance)}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showSimulator && debts.length > 0 && (
        <Card title="Simulasi Pelunasan Utang">
          <div className="space-y-4">
            <Input
              label="Extra payment / bulan"
              type="number"
              value={extraPayment}
              onChange={(e) => setExtraPayment(e.target.value)}
            />
            <Button onClick={runDebtSimulator} className="w-full sm:w-auto">
              Jalankan Simulasi
            </Button>
          </div>
        </Card>
      )}

      {showForm && (
        <Card title="Goal Baru">
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <Input label="Nama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Select label="Tipe" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="SAVINGS">Tabungan</option>
              <option value="DEBT">Pelunasan Utang</option>
              <option value="FIRE">FIRE Milestone</option>
            </Select>
            <Input label="Target" type="number" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} required />
            <Input label="Sudah Terkumpul" type="number" value={form.currentAmount} onChange={(e) => setForm({ ...form, currentAmount: e.target.value })} />
            <Button type="submit" className="sm:col-span-2">
              Simpan
            </Button>
          </form>
        </Card>
      )}

      {debtResult && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card title="Snowball (Utang Terkecil Dulu)">
            <p className="text-2xl font-bold">{debtResult.snowball.monthsToPayoff} bulan</p>
            <p className="text-sm text-slate-500">Total bunga: {formatIDR(debtResult.snowball.totalInterest)}</p>
            <p className="mt-1 text-xs text-slate-400">Extra: {formatIDR(debtResult.extraPayment)}/bln</p>
          </Card>
          <Card title="Avalanche (Bunga Tertinggi Dulu)">
            <p className="text-2xl font-bold">{debtResult.avalanche.monthsToPayoff} bulan</p>
            <p className="text-sm text-slate-500">Total bunga: {formatIDR(debtResult.avalanche.totalInterest)}</p>
            <p className="mt-1 text-xs text-slate-400">Extra: {formatIDR(debtResult.extraPayment)}/bln</p>
          </Card>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {goals.length === 0 ? (
          <Card>
            <p className="py-4 text-center text-sm text-slate-500">Belum ada goal. Tambahkan target keuangan pertama Anda.</p>
          </Card>
        ) : (
          goals.map((goal) => {
            const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            return (
              <Card key={goal.id} title={goal.name} subtitle={goal.type}>
                <ProgressBar value={progress} className="mb-2" />
                <div className="flex justify-between text-sm">
                  <span>{formatIDR(goal.currentAmount)}</span>
                  <span className="text-slate-500">
                    {formatPercent(progress)} · {formatIDR(goal.targetAmount)}
                  </span>
                </div>
                {goal.targetDate && (
                  <p className="mt-2 text-xs text-slate-400">Target: {formatDate(goal.targetDate)}</p>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
