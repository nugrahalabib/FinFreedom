"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Target,
  Menu,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/budget", label: "Budget", icon: PiggyBank },
  { href: "/goals", label: "Goals", icon: Target },
];

export function MobileNav({ onMenuOpen }: { onMenuOpen: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-lg lg:hidden">
      <div
        className="mx-auto flex max-w-lg items-stretch justify-around px-1"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))", paddingTop: "0.375rem" }}
      >
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-[48px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium leading-tight transition-colors",
                active ? "text-emerald-600" : "text-slate-400"
              )}
            >
              <Icon className={cn("h-[22px] w-[22px] shrink-0", active && "stroke-[2.5]")} />
              <span className="max-w-full truncate">{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onMenuOpen}
          className="flex min-h-[48px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-medium leading-tight text-slate-400"
        >
          <Menu className="h-[22px] w-[22px] shrink-0" />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  );
}

export function MobileHeader({
  title,
  onMenuOpen,
  action,
}: {
  title: string;
  onMenuOpen: () => void;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-40 -mx-4 mb-6 flex items-center justify-between border-b border-slate-100 bg-slate-50/95 px-4 py-3 backdrop-blur-lg lg:hidden">
      <button
        type="button"
        onClick={onMenuOpen}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-white"
        aria-label="Buka menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      <h1 className="text-base font-semibold text-slate-900">{title}</h1>
      <div className="flex h-10 w-10 items-center justify-center">{action}</div>
    </header>
  );
}

export function Fab({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition-transform active:scale-95 lg:hidden"
      aria-label="Tambah transaksi"
    >
      <Plus className="h-6 w-6" />
    </Link>
  );
}
