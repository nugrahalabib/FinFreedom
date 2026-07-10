import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const u = await prisma.user.findUnique({ where: { email: "demo@finfreedom.id" } });
  if (!u) return;
  const txs = await prisma.transaction.findMany({
    where: { userId: u.id },
    orderBy: { amount: "desc" },
    take: 5,
    select: { payee: true, amount: true, type: true },
  });
  const acc = await prisma.account.findMany({
    where: { userId: u.id },
    select: { name: true, balance: true },
  });
  console.log("transactions:", txs);
  console.log("accounts:", acc);
}
main().finally(() => prisma.$disconnect());
