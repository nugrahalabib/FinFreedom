"use client";

import Link from "next/link";
import { Card, Button, PageHeader } from "@/components/ui";
import { UnavailableFeature, InfoBanner } from "@/components/ui/feature-status";
import { ROADMAP_FEATURES } from "@/lib/constants";
import { Upload, RefreshCw } from "lucide-react";

export default function BankSyncPage() {
  const feature = ROADMAP_FEATURES.bankSync;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="Bank Auto-Sync"
        description="Sinkronisasi otomatis rekening bank"
      />

      <UnavailableFeature title={feature.title} description={feature.description} />

      <InfoBanner>
        <p className="font-medium text-slate-700">Alternatif yang sudah tersedia sekarang:</p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-slate-600">
          <li>Input transaksi manual di halaman Transaksi</li>
          <li>Import file CSV di halaman Import</li>
          <li>Tambah akun bank/ewallet manual di halaman Akun</li>
        </ul>
      </InfoBanner>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Import CSV">
          <p className="mb-4 text-sm text-slate-500">
            Upload mutasi rekening dari bank Anda dalam format CSV.
          </p>
          <Link href="/import">
            <Button variant="secondary" className="w-full gap-2">
              <Upload className="h-4 w-4" />
              Buka Import
            </Button>
          </Link>
        </Card>
        <Card title="Status Integrasi Bank">
          <p className="mb-3 text-sm text-slate-500">
            Semua provider di bawah masih dalam tahap pengembangan:
          </p>
          <ul className="space-y-2 text-sm">
            {["BCA", "Bank Mandiri", "BRI", "BNI", "Bank Jago", "Finverse"].map((bank) => (
              <li key={bank} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span>{bank}</span>
                <span className="text-xs font-medium text-amber-600">Belum tersedia</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Mengapa belum tersedia?">
        <p className="text-sm text-slate-600">
          Auto-sync bank memerlukan perjanjian API resmi dengan masing-masing bank atau agregator
          berlisensi OJK. FinFreedom tidak akan menampilkan fitur palsu yang seolah-olah sudah
          terhubung padahal belum. Kami akan mengaktifkan fitur ini setelah integrasi benar-benar
          siap dan terverifikasi.
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
          <RefreshCw className="h-3.5 w-3.5" />
          Terakhir diperbarui: Juni 2026
        </div>
      </Card>
    </div>
  );
}
