"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { formatIDR, formatDate, cn } from "@/lib/utils";
import { Card, Button, Input, Select, Badge, PageHeader } from "@/components/ui";
import { Fab } from "@/components/layout/mobile-nav";

interface Transaction {
  id: string;
  amount: number;
  type: string;
  date: string;
  payee: string | null;
  status: string;
  category: { name: string; icon: string | null } | null;
  account: { name: string };
}

function TransactionRow({ tx }: { tx: Transaction }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3.5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base",
            tx.type === "INCOME" ? "bg-emerald-50" : "bg-slate-50"
          )}
        >
          {tx.category?.icon || (tx.type === "INCOME" ? "💰" : tx.type === "TRANSFER" ? "↔️" : "💸")}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">{tx.payee || tx.category?.name || "—"}</p>
          <p className="truncate text-xs text-slate-400">
            {tx.account.name} · {formatDate(tx.date)}
          </p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p className={cn("text-sm font-semibold", tx.type === "INCOME" ? "text-emerald-600" : tx.type === "TRANSFER" ? "text-blue-600" : "text-slate-800")}>
          {tx.type === "INCOME" ? "+" : tx.type === "TRANSFER" ? "↔" : "−"}
          {formatIDR(tx.amount)}
        </p>
        <Badge variant={tx.status === "CLEARED" ? "success" : "warning"}>
          {tx.status}
        </Badge>
      </div>
    </div>
  );
}

export default function TransactionsPageWrapper() {
  return (
    <Suspense>
      <TransactionsPage />
    </Suspense>
  );
}

function TransactionsPage() {
  const searchParams = useSearchParams();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    accountId: "",
    transferToAccountId: "",
    categoryId: "",
    type: "EXPENSE",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    payee: "",
    notes: "",
  });

  async function load() {
    setLoading(true);
    try {
      const [txRes, accRes, catRes] = await Promise.all([
        fetch(`/api/v1/transactions?search=${encodeURIComponent(search)}`),
        fetch("/api/v1/accounts"),
        fetch("/api/v1/categories"),
      ]);
      const txData = await txRes.json();
      setTransactions(Array.isArray(txData.transactions) ? txData.transactions : []);
      const accData = await accRes.json();
      setAccounts(Array.isArray(accData) ? accData : []);
      const catData = await catRes.json();
      setCategories(Array.isArray(catData) ? catData : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [search]);

  useEffect(() => {
    if (searchParams.get("add") === "1") setShowForm(true);
  }, [searchParams]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      accountId: form.accountId,
      type: form.type,
      amount: parseFloat(form.amount),
      date: form.date,
      payee: form.payee || undefined,
      notes: form.notes || undefined,
    };
    if (form.type === "TRANSFER") {
      payload.transferToAccountId = form.transferToAccountId;
    } else if (form.categoryId) {
      payload.categoryId = form.categoryId;
    }
    await fetch("/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setShowForm(false);
    setForm({ ...form, amount: "", payee: "", notes: "", transferToAccountId: "" });
    load();
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Transaksi"
        description="Kelola semua transaksi keuangan"
        action={
          <Button className="hidden w-full sm:w-auto lg:inline-flex" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Batal" : "+ Tambah"}
          </Button>
        }
      />

      {showForm && (
        <Card title="Transaksi Baru">
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <Select label="Akun" value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} required>
              <option value="">Pilih akun</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
            <Select label="Tipe" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, categoryId: "", transferToAccountId: "" })}>
              <option value="EXPENSE">Pengeluaran</option>
              <option value="INCOME">Pemasukan</option>
              <option value="TRANSFER">Transfer antar akun</option>
            </Select>
            {form.type === "TRANSFER" && (
              <Select
                label="Ke akun"
                value={form.transferToAccountId}
                onChange={(e) => setForm({ ...form, transferToAccountId: e.target.value })}
                required
              >
                <option value="">Pilih akun tujuan</option>
                {accounts
                  .filter((a) => a.id !== form.accountId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
              </Select>
            )}
            <Input label="Jumlah" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            <Input label="Tanggal" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            <Input label="Keterangan" value={form.payee} onChange={(e) => setForm({ ...form, payee: e.target.value })} />
            {form.type !== "TRANSFER" && (
            <Select label="Kategori" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Auto / None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full sm:w-auto">
                Simpan
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Input placeholder="Cari transaksi..." value={search} onChange={(e) => setSearch(e.target.value)} />

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">Memuat transaksi...</p>
        ) : (
          <>
        {/* Mobile: card list */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {transactions.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">Belum ada transaksi.</p>
          ) : (
            transactions.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
          )}
        </div>

        {/* Desktop: table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-3 pr-4">Tanggal</th>
                <th className="pb-3 pr-4">Payee</th>
                <th className="pb-3 pr-4">Kategori</th>
                <th className="pb-3 pr-4">Akun</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">Belum ada transaksi.</td></tr>
              ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4">{formatDate(tx.date)}</td>
                  <td className="py-3 pr-4">{tx.payee || "—"}</td>
                  <td className="py-3 pr-4">
                    {tx.category?.icon} {tx.category?.name || "—"}
                  </td>
                  <td className="py-3 pr-4">{tx.account.name}</td>
                  <td className="py-3 pr-4">
                    <Badge variant={tx.status === "CLEARED" ? "success" : "warning"}>{tx.status}</Badge>
                  </td>
                  <td className={`py-3 text-right font-medium ${tx.type === "INCOME" ? "text-emerald-600" : tx.type === "TRANSFER" ? "text-blue-600" : ""}`}>
                    {tx.type === "INCOME" ? "+" : tx.type === "TRANSFER" ? "↔" : "-"}
                    {formatIDR(tx.amount)}
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
          </>
        )}
      </Card>

      <Fab href="/transactions?add=1" />
    </div>
  );
}
