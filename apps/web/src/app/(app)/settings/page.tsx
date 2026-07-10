"use client";

import { useEffect, useState } from "react";
import { formatIDR } from "@/lib/utils";
import { Card, Button, PageHeader } from "@/components/ui";
import { InfoBanner } from "@/components/ui/feature-status";
import { LogOut } from "lucide-react";
import { formatSubscriptionTier } from "@/lib/constants";

export default function SettingsPage() {
  const [user, setUser] = useState<{
    name: string | null;
    email: string;
    subscriptionTier: string;
    trialEndsAt?: string | null;
  } | null>(null);
  const [zakat, setZakat] = useState<{ totalWealth: number; nisab: number; isEligible: boolean; zakatAmount: number } | null>(null);
  const [tax, setTax] = useState<{ grossIncome: number; estimatedTax: number; effectiveRate: number } | null>(null);
  const [bpjs, setBpjs] = useState<{
    monthlySalary: number;
    kesehatan: number;
    jht: number;
    jp: number;
    total: number;
  } | null>(null);
  const [islamicMode, setIslamicMode] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/id?type=zakat").then((r) => r.json()),
      fetch("/api/v1/id?type=tax").then((r) => r.json()),
      fetch("/api/v1/id?type=bpjs").then((r) => r.json()),
      fetch("/api/v1/auth/session").then((r) => r.json()),
    ]).then(([z, t, b, session]) => {
      setZakat(z);
      setTax(t);
      setBpjs(b);
      if (session.user) {
        setUser(session.user);
        setIslamicMode(session.user.islamicMode ?? false);
      }
    });
  }, []);

  async function handleLogout() {
    await fetch("/api/v1/auth/session", { method: "POST" });
    window.location.href = "/login";
  }

  async function toggleIslamicMode() {
    const res = await fetch("/api/v1/household", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ islamicMode: !islamicMode }),
    });
    const data = await res.json();
    setIslamicMode(data.islamicMode);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader title="Pengaturan" description="Profil, fitur Indonesia, dan preferensi" />

      {user && (
        <Card title="Akun">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
              {(user.name || user.email).slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">{user.name || "Pengguna"}</p>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
              <p className="text-xs text-slate-400">
                {formatSubscriptionTier(user.subscriptionTier, user.trialEndsAt)}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="mt-4 w-full text-red-600 hover:bg-red-50 hover:text-red-700 sm:w-auto"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Keluar dari akun
          </Button>
        </Card>
      )}

      <Card title="Mode Keuangan Syariah">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" className="mt-1 h-5 w-5 rounded" checked={islamicMode} onChange={toggleIslamicMode} />
          <span className="text-sm">
            Sembunyikan kategori berbasis bunga/riba di daftar kategori. Fitur ini saat ini hanya memfilter
            tampilan kategori — simulasi utang dan investasi masih menggunakan input manual Anda.
          </span>
        </label>
      </Card>

      {zakat && (
        <Card title="Kalkulator Zakat">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Total Harta</p>
              <p className="text-lg font-bold sm:text-xl">{formatIDR(zakat.totalWealth)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Nisab</p>
              <p className="text-lg font-bold sm:text-xl">{formatIDR(zakat.nisab)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Zakat (2.5%)</p>
              <p className="text-lg font-bold text-emerald-600 sm:text-xl">{formatIDR(zakat.zakatAmount)}</p>
            </div>
          </div>
          <p className="mt-2 text-sm">{zakat.isEligible ? "Memenuhi nisab (estimasi)" : "Belum memenuhi nisab (estimasi)"}</p>
          <InfoBanner className="mt-3">
            Perhitungan berdasarkan data akun dan investasi yang Anda input. Bukan fatwa resmi — konsultasikan
            dengan ahli zakat untuk keputusan final.
          </InfoBanner>
        </Card>
      )}

      {tax && (
        <Card title="Ringkasan Pajak (PPh 21)">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Penghasilan Bruto</p>
              <p className="text-lg font-bold sm:text-xl">{formatIDR(tax.grossIncome)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Estimasi PPh 21</p>
              <p className="text-lg font-bold sm:text-xl">{formatIDR(tax.estimatedTax)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Effective Rate</p>
              <p className="text-lg font-bold sm:text-xl">{tax.effectiveRate.toFixed(1)}%</p>
            </div>
          </div>
        </Card>
      )}

      {bpjs && (
        <Card title="BPJS Calculator">
          <p className="text-sm text-slate-500">
            Estimasi iuran BPJS berdasarkan penghasilan bulan ini ({formatIDR(bpjs.monthlySalary)}):
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Kesehatan (1%)</p>
              <p className="font-semibold">{formatIDR(bpjs.kesehatan)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">JHT (2%)</p>
              <p className="font-semibold">{formatIDR(bpjs.jht)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">JP (1%)</p>
              <p className="font-semibold">{formatIDR(bpjs.jp)}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-100">
              <p className="text-xs text-emerald-600">Total Iuran</p>
              <p className="text-lg font-bold text-emerald-700">{formatIDR(bpjs.total)}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
