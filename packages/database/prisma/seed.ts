/**
 * Database seed — no fake user data by default.
 * Set SEED_DEMO=true only for local development if you want sample data.
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: "Gaji", icon: "💰", isIncome: true, color: "#059669" },
  { name: "Freelance", icon: "💼", isIncome: true, color: "#10b981" },
  { name: "Makan & Minum", icon: "🍔", isIncome: false, color: "#ef4444", flexBucket: "FLEXIBLE" as const },
  { name: "Transport", icon: "🚗", isIncome: false, color: "#f97316", flexBucket: "FLEXIBLE" as const },
  { name: "Tabungan", icon: "🏦", isIncome: false, color: "#059669" },
];

async function seedDemoUser() {
  console.warn("⚠ SEED_DEMO=true — creating development sample user only. Do NOT use in production.");

  const passwordHash = await bcrypt.hash("demo123456", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@finfreedom.id" },
    update: {},
    create: {
      email: "demo@finfreedom.id",
      passwordHash,
      name: "Dev Sample",
      subscriptionTier: "TRIAL",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  for (const [i, cat] of DEFAULT_CATEGORIES.entries()) {
    const existing = await prisma.category.findFirst({
      where: { userId: user.id, name: cat.name },
    });
    if (!existing) {
      await prisma.category.create({
        data: { userId: user.id, ...cat, sortOrder: i },
      });
    }
  }

  console.log("Dev sample user: demo@finfreedom.id / demo123456 (empty account — add your own data)");
}

async function main() {
  if (process.env.SEED_DEMO === "true") {
    await seedDemoUser();
  } else {
    console.log("Seed skipped — no demo data created.");
    console.log("Register at /register to create a real account with your own data.");
    console.log("For local dev sample login only: SEED_DEMO=true npm run db:seed");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
