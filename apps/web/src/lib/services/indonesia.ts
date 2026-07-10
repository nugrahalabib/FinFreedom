import { prisma } from "@finfreedom/database";
import { applyTransactionRules } from "./finance";

const GOLD_NISAB_GRAMS = 85;
const SILVER_NISAB_GRAMS = 595;
const GOLD_PRICE_PER_GRAM = 1_500_000;

export function calculateNisab() {
  return {
    goldNisab: GOLD_NISAB_GRAMS * GOLD_PRICE_PER_GRAM,
    silverNisab: SILVER_NISAB_GRAMS * 15_000,
    goldPricePerGram: GOLD_PRICE_PER_GRAM,
    goldGrams: GOLD_NISAB_GRAMS,
  };
}

export async function calculateZakat(userId: string) {
  const accounts = await prisma.account.findMany({
    where: { userId, isArchived: false, type: { notIn: ["LOAN", "LIABILITY", "CREDIT_CARD"] } },
  });

  const totalWealth = accounts.reduce((s, a) => s + a.balance, 0);
  const nisab = calculateNisab();
  const isEligible = totalWealth >= nisab.goldNisab;
  const zakatAmount = isEligible ? totalWealth * 0.025 : 0;

  return {
    totalWealth,
    nisab: nisab.goldNisab,
    isEligible,
    zakatAmount,
    ...nisab,
  };
}

export async function getTaxSummary(userId: string, year: number) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59);

  const income = await prisma.transaction.aggregate({
    where: { userId, type: "INCOME", status: "CLEARED", date: { gte: start, lte: end } },
    _sum: { amount: true },
  });

  const annualIncome = income._sum.amount || 0;
  const { calculatePPh21 } = await import("./fire");
  const estimatedTax = calculatePPh21(annualIncome);
  const ptkp = 54_000_000;
  const taxableIncome = Math.max(0, annualIncome - ptkp);

  return {
    year,
    grossIncome: annualIncome,
    ptkp,
    taxableIncome,
    estimatedTax,
    effectiveRate: annualIncome > 0 ? (estimatedTax / annualIncome) * 100 : 0,
    monthlySetAside: estimatedTax / 12,
  };
}

export async function suggestCategory(userId: string, payee: string, amount: number) {
  const rule = await applyTransactionRules(userId, payee, amount);
  if (rule) return rule;

  const feedbacks = await prisma.categorizationFeedback.findMany({
    where: { userId },
    include: { user: false },
  });

  const payeeLower = payee.toLowerCase();
  for (const fb of feedbacks) {
    if (payeeLower.includes(fb.payee.toLowerCase()) || fb.payee.toLowerCase().includes(payeeLower)) {
      return { categoryId: fb.categoryId, confidence: 0.8 };
    }
  }

  return null;
}

export async function recordCategorizationFeedback(userId: string, payee: string, categoryId: string) {
  await prisma.categorizationFeedback.create({
    data: { userId, payee, categoryId },
  });
}

export async function getMonthlyIncome(userId: string): Promise<number> {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const income = await prisma.transaction.aggregate({
    where: {
      userId,
      type: "INCOME",
      status: "CLEARED",
      date: { gte: start, lte: end },
    },
    _sum: { amount: true },
  });

  if (income._sum.amount) return income._sum.amount;

  const fire = await prisma.firePlan.findUnique({ where: { userId } });
  return fire?.monthlyIncome ?? 0;
}

export const BPJS_RATES = {
  kesehatan: { employee: 0.01, employer: 0.04, maxSalary: 12_000_000 },
  ketenagakerjaan: { jht: 0.02, jkk: 0.0024, jkm: 0.003, jp: 0.01 },
};

export function calculateBPJS(monthlySalary: number) {
  const base = Math.min(monthlySalary, BPJS_RATES.kesehatan.maxSalary);
  return {
    kesehatan: base * BPJS_RATES.kesehatan.employee,
    jht: monthlySalary * BPJS_RATES.ketenagakerjaan.jht,
    jp: Math.min(monthlySalary, 10_547_400) * BPJS_RATES.ketenagakerjaan.jp,
    total:
      base * BPJS_RATES.kesehatan.employee +
      monthlySalary * BPJS_RATES.ketenagakerjaan.jht +
      Math.min(monthlySalary, 10_547_400) * BPJS_RATES.ketenagakerjaan.jp,
  };
}

export const BANK_PROVIDERS = [
  { id: "bca", name: "BCA", status: "planned", method: "manual" },
  { id: "mandiri", name: "Bank Mandiri", status: "planned", method: "manual" },
  { id: "bri", name: "BRI", status: "planned", method: "manual" },
  { id: "bni", name: "BNI", status: "planned", method: "manual" },
  { id: "jago", name: "Bank Jago", status: "planned", method: "api" },
  { id: "finverse", name: "Finverse (Aggregator)", status: "evaluation", method: "aggregator" },
];

export async function syncBankConnection(_connectionId: string, _userId: string): Promise<never> {
  throw new Error(
    "Bank auto-sync belum tersedia. Gunakan Import CSV atau input transaksi manual."
  );
}
