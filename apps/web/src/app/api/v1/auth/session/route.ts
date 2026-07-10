import { json } from "@/lib/api-helpers";
import { destroySession, getSession } from "@/lib/auth";
import { prisma } from "@finfreedom/database";

export async function POST() {
  await destroySession();
  return json({ success: true });
}

export async function GET() {
  const session = await getSession();
  if (!session) return json({ authenticated: false });

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      locale: true,
      currency: true,
      subscriptionTier: true,
      trialEndsAt: true,
      islamicMode: true,
    },
  });

  return json({ authenticated: true, user });
}
