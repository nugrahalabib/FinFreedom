"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { TrendingUp, Shield, Upload } from "lucide-react";
import { AuthDivider, GoogleSignInButton } from "@/components/auth/google-sign-in-button";

const GOOGLE_ERRORS: Record<string, string> = {
  google_not_configured: "Login Google belum dikonfigurasi di server.",
  google_denied: "Login Google dibatalkan.",
  google_invalid_state: "Sesi Google tidak valid. Coba lagi.",
  google_account_mismatch: "Email Google tidak cocok dengan akun yang ada.",
  google_failed: "Login Google gagal. Coba lagi.",
};

function LoginForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const code = searchParams.get("error");
    if (code && GOOGLE_ERRORS[code]) {
      setError(GOOGLE_ERRORS[code]);
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Login gagal");
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Masuk</h2>
        <p className="mt-1 text-sm text-slate-500">Google atau email & password</p>
      </div>

      <GoogleSignInButton />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="nama@email.com"
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="••••••••"
        />
        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">
            {error}
          </div>
        )}
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "Memproses..." : "Masuk dengan Email"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Belum punya akun?{" "}
        <Link href="/register" className="font-medium text-emerald-600 hover:text-emerald-700">
          Daftar gratis
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-bold text-white shadow-lg shadow-emerald-500/30">
            FF
          </div>
          <span className="text-xl font-bold">FinFreedom</span>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-4xl font-bold leading-tight">
              Keuangan Anda,
              <br />
              <span className="text-emerald-400">data nyata.</span>
            </h2>
            <p className="mt-4 text-lg text-slate-400">
              Catat, rencanakan, dan pantau keuangan pribadi — tanpa data palsu, tanpa fitur tipu-tipu.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: TrendingUp, text: "Budget, goals, FIRE planner dengan data Anda sendiri" },
              { icon: Shield, text: "Data terisolasi per akun — privasi penuh" },
              { icon: Upload, text: "Input manual atau import CSV — langsung tercatat" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-slate-300">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-600">© 2026 FinFreedom. Indonesia-first personal finance.</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white">
              FF
            </div>
            <h1 className="text-2xl font-bold text-slate-900">FinFreedom</h1>
          </div>

          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
