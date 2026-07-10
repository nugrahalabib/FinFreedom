import { prisma } from "@finfreedom/database";
import { DEFAULT_CATEGORIES } from "@/lib/constants";

export async function seedDefaultCategories(userId: string) {
  const count = await prisma.category.count({ where: { userId } });
  if (count > 0) return;

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((c, i) => ({
      userId,
      name: c.name,
      icon: c.icon,
      color: c.color,
      isIncome: c.isIncome,
      flexBucket: c.flexBucket,
      sortOrder: i,
    })),
  });
}

export async function createTrialUser(data: {
  email: string;
  name?: string | null;
  image?: string | null;
  googleId?: string | null;
  passwordHash?: string | null;
}) {
  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      image: data.image,
      googleId: data.googleId,
      passwordHash: data.passwordHash,
      subscriptionTier: "TRIAL",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      emailVerified: data.googleId ? new Date() : undefined,
    },
  });

  await seedDefaultCategories(user.id);
  return user;
}
