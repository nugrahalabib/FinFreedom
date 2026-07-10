import { NextRequest, NextResponse } from "next/server";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { getIncomeStatement, detectAnomalies, exportToCSV } from "@/lib/services/reports";
import { prisma } from "@finfreedom/database";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "income-statement";
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));
  const format = searchParams.get("format");

  if (type === "anomalies") return json(await detectAnomalies(userId));
  if (type === "income-statement") return json(await getIncomeStatement(userId, year, month));

  if (format === "csv") {
    const txs = await prisma.transaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { date: "desc" },
    });
    const csv = exportToCSV(
      txs.map((t) => ({
        date: t.date,
        payee: t.payee,
        amount: t.amount,
        type: t.type,
        category: t.category?.name,
      }))
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="finfreedom-${year}.csv"`,
      },
    });
  }

  return json(await getIncomeStatement(userId, year, month));
});
