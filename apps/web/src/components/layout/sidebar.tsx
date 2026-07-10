"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  PiggyBank,
  Target,
  TrendingUp,
  Flame,
  FileText,
  Receipt,
  Upload,
  Settings,
  Bot,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatSubscriptionTier } from "@/lib/constants";

const navGroups = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Keuangan",
    items: [
      { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
      { href: "/accounts", label: "Akun", icon: Wallet },
      { href: "/budget", label: "Budget", icon: PiggyBank },
      { href: "/bills", label: "Tagihan", icon: Receipt },
      { href: "/import", label: "Import", icon: Upload },
    ],
  },
  {
    label: "Perencanaan",
    items: [
      { href: "/goals", label: "Goals", icon: Target },
      { href: "/investments", label: "Investasi", icon: TrendingUp },
      { href: "/fire", label: "FIRE Planner", icon: Flame },
      { href: "/reports", label: "Laporan", icon: FileText },
    ],
  },
  {
    label: "Sistem",
    items: [
      { href: "/settings/agents", label: "AI Agents", icon: Bot },
      { href: "/settings/bank-sync", label: "Bank Sync", icon: RefreshCw },
      { href: "/settings", label: "Pengaturan", icon: Settings },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/settings") return pathname === "/settings";
  return pathname === href || pathname.startsWith(href + "/");
}

export function Sidebar({
  userName,
  subscriptionTier,
  trialEndsAt,
  onNavigate,
}: {
  userName?: string;
  subscriptionTier?: string;
  trialEndsAt?: Date | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/v1/auth/session", { method: "POST" });
    window.location.href = "/login";
  }

  const initials = (userName || "U").slice(0, 2).toUpperCase();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white shadow-sm shadow-emerald-600/30">
          FF
        </div>
        <div>
          <div className="text-sm font-bold text-slate-900">FinFreedom</div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Financial Freedom
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150",
                      active
                        ? "bg-emerald-50 text-emerald-700 shadow-sm"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-emerald-600" : "text-slate-400")} />
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-slate-100 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{userName || "User"}</p>
            <p className="text-xs text-slate-400">
              {formatSubscriptionTier(subscriptionTier || "TRIAL", trialEndsAt)}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </aside>
  );
}
