import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@finfreedom/database";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { name: true, email: true, subscriptionTier: true, trialEndsAt: true },
  });

  return (
    <AppShell
      userName={user?.name || user?.email}
      subscriptionTier={user?.subscriptionTier}
      trialEndsAt={user?.trialEndsAt}
    >
      {children}
    </AppShell>
  );
}
