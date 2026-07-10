"use client";

import { useEffect, useState } from "react";
import { Card, Button, Select } from "@/components/ui";

export default function ImportPage() {
  const [accounts, setAccounts] = useState<Array<{ id: string; name: string }>>([]);
  const [accountId, setAccountId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{ imported: number; skipped: number; total: number } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/v1/accounts").then((r) => r.json()).then(setAccounts);
  }, []);

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !accountId) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("accountId", accountId);

    const res = await fetch("/api/v1/transactions/import/csv", { method: "POST", body: formData });
    setResult(await res.json());
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Import Transaksi</h1>
        <p className="text-slate-500">Import dari CSV (format: tanggal, payee, jumlah, tipe)</p>
      </div>

      <Card title="Import CSV">
        <form onSubmit={handleImport} className="space-y-4">
          <Select label="Akun Tujuan" value={accountId} onChange={(e) => setAccountId(e.target.value)} required>
            <option value="">Pilih akun</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>

          <div>
            <label className="text-sm font-medium">File CSV</label>
            <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-1 block w-full text-sm" required />
          </div>

          <div className="rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800">
            <p className="font-medium">Format CSV:</p>
            <code className="text-xs">Tanggal,Payee,Jumlah,Tipe</code>
            <p className="mt-2 text-slate-500">2026-06-01,Warung Makan,45000,EXPENSE</p>
          </div>

          <Button type="submit" disabled={loading}>{loading ? "Importing..." : "Import"}</Button>
        </form>

        {result && (
          <div className="mt-4 rounded-lg bg-emerald-50 p-4 dark:bg-emerald-900/20">
            <p>Imported: {result.imported} · Skipped (duplikat): {result.skipped} · Total: {result.total}</p>
          </div>
        )}
      </Card>
    </div>
  );
}
