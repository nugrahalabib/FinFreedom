/** Default categories created for every new user at registration. */
export const DEFAULT_CATEGORIES = [
  { name: "Gaji", icon: "💰", isIncome: true, color: "#059669" },
  { name: "Freelance", icon: "💼", isIncome: true, color: "#10b981" },
  { name: "Investasi", icon: "📈", isIncome: true, color: "#6366f1" },
  { name: "THR & Bonus", icon: "🎁", isIncome: true, color: "#f59e0b" },
  { name: "Makan & Minum", icon: "🍔", isIncome: false, color: "#ef4444", flexBucket: "FLEXIBLE" as const },
  { name: "Transport", icon: "🚗", isIncome: false, color: "#f97316", flexBucket: "FLEXIBLE" as const },
  { name: "Sewa/KPR", icon: "🏠", isIncome: false, color: "#8b5cf6", flexBucket: "FIXED" as const },
  { name: "Utilities", icon: "⚡", isIncome: false, color: "#06b6d4", flexBucket: "FIXED" as const },
  { name: "BPJS", icon: "🏥", isIncome: false, color: "#14b8a6", flexBucket: "FIXED" as const },
  { name: "Hiburan", icon: "🎬", isIncome: false, color: "#ec4899", flexBucket: "FLEXIBLE" as const },
  { name: "Belanja", icon: "🛍️", isIncome: false, color: "#a855f7", flexBucket: "FLEXIBLE" as const },
  { name: "Kesehatan", icon: "💊", isIncome: false, color: "#22c55e", flexBucket: "FLEXIBLE" as const },
  { name: "Pendidikan", icon: "📚", isIncome: false, color: "#3b82f6", flexBucket: "NON_MONTHLY" as const },
  { name: "Zakat & Sedekah", icon: "🕌", isIncome: false, color: "#059669", flexBucket: "NON_MONTHLY" as const },
  { name: "Tabungan", icon: "🏦", isIncome: false, color: "#059669" },
  { name: "Transfer", icon: "↔️", isIncome: false, color: "#64748b" },
];

/** Budget methods that are fully implemented in the engine. */
export const IMPLEMENTED_BUDGET_METHODS = ["FLEX", "PERCENTAGE", "ZERO_BASED", "ENVELOPE"] as const;

export type ImplementedBudgetMethod = (typeof IMPLEMENTED_BUDGET_METHODS)[number];

export const BUDGET_METHOD_LABELS: Record<ImplementedBudgetMethod, string> = {
  FLEX: "Flex Budget",
  PERCENTAGE: "50/30/20",
  ZERO_BASED: "Zero-Based",
  ENVELOPE: "Envelope",
};

export const BUDGET_METHOD_DESCRIPTIONS: Record<ImplementedBudgetMethod, string> = {
  FLEX: "Alokasi per kategori berdasarkan riwayat pengeluaran Anda.",
  PERCENTAGE: "50% kebutuhan (fixed), 30% keinginan (flexible), 20% tabungan.",
  ZERO_BASED: "Setiap rupiah pendapatan harus dialokasikan — sisa = 0.",
  ENVELOPE: "Seperti flex budget dengan opsi rollover per kategori.",
};

/** Features not yet available — shown honestly in UI. */
export const ROADMAP_FEATURES = {
  bankSync: {
    status: "belum_tersedia" as const,
    title: "Bank Auto-Sync",
    description: "Integrasi API bank (BCA, Mandiri, Jago, dll.) masih dalam pengembangan. Gunakan Import CSV atau input manual untuk saat ini.",
    eta: null,
  },
  aiAdaptiveBudget: {
    status: "belum_tersedia" as const,
    title: "Budget AI-Adaptive",
    description: "Penyesuaian budget otomatis berbasis ML belum tersedia.",
    eta: null,
  },
};

export function formatSubscriptionTier(tier: string, trialEndsAt?: Date | string | null): string {
  const trialEnd = trialEndsAt ? new Date(trialEndsAt) : null;
  if (tier === "PREMIUM") return "Premium";
  if (tier === "PREMIUM_PLUS") return "Premium+";
  if (trialEnd && trialEnd > new Date()) {
    const days = Math.ceil((trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return `Trial (${days} hari)`;
  }
  return "Trial berakhir";
}
