"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { MobileNav } from "./mobile-nav";
import { X } from "lucide-react";

import { formatSubscriptionTier } from "@/lib/constants";

export function AppShell({
  userName,
  subscriptionTier,
  trialEndsAt,
  children,
}: {
  userName?: string;
  subscriptionTier?: string;
  trialEndsAt?: Date | null;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          userName={userName}
          subscriptionTier={subscriptionTier}
          trialEndsAt={trialEndsAt}
        />
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[min(85vw,320px)] animate-in slide-in-from-left shadow-2xl">
            <Sidebar
              userName={userName}
              subscriptionTier={subscriptionTier}
              trialEndsAt={trialEndsAt}
              onNavigate={() => setMenuOpen(false)}
            />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <main className="w-full overflow-x-hidden lg:ml-64">
        <div className="mx-auto min-h-screen w-full max-w-7xl min-w-0 px-4 pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] pt-3 sm:px-5 sm:pt-4 lg:px-8 lg:py-8 lg:pb-8">
          {children}
        </div>
      </main>

      <MobileNav onMenuOpen={() => setMenuOpen(true)} />
    </div>
  );
}
