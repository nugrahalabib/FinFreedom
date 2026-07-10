import { prisma } from "@finfreedom/database";
import { json, error, withAuthNoParams } from "@/lib/api-helpers";
import { BANK_PROVIDERS } from "@/lib/services/indonesia";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const view = new URL(req.url).searchParams.get("view");

  if (view === "providers") {
    return json(
      BANK_PROVIDERS.map((p) => ({
        ...p,
        available: false,
        message: "Integrasi API bank belum tersedia",
      }))
    );
  }

  const connections = await prisma.bankConnection.findMany({
    where: { userId },
    include: { account: true, syncJobs: { orderBy: { startedAt: "desc" }, take: 3 } },
  });
  return json(connections);
});

export const POST = withAuthNoParams(async (req) => {
  const body = await req.json();

  if (body.action === "sync") {
    return error(
      "Bank auto-sync belum tersedia. Gunakan Import CSV atau input transaksi manual.",
      501
    );
  }

  return error(
    "Koneksi bank otomatis belum tersedia. Fitur ini memerlukan integrasi API resmi per bank yang masih dalam pengembangan.",
    501
  );
});
