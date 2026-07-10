import { NextRequest } from "next/server";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { calculateZakat, getTaxSummary, calculateBPJS, suggestCategory, recordCategorizationFeedback, getMonthlyIncome } from "@/lib/services/indonesia";
import { prisma } from "@finfreedom/database";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  if (type === "zakat") return json(await calculateZakat(userId));
  if (type === "tax") {
    const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));
    return json(await getTaxSummary(userId, year));
  }
  if (type === "bpjs") {
    const salaryParam = searchParams.get("salary");
    const salary = salaryParam ? parseFloat(salaryParam) : await getMonthlyIncome(userId);
    const breakdown = calculateBPJS(salary);
    return json({ monthlySalary: salary, ...breakdown });
  }

  return json({ error: "Unknown type" }, 400);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();

  if (body.action === "suggest-category") {
    return json(await suggestCategory(userId, body.payee, body.amount));
  }

  if (body.action === "feedback") {
    await recordCategorizationFeedback(userId, body.payee, body.categoryId);
    return json({ success: true });
  }

  if (body.action === "zakat-record") {
    const record = await prisma.zakatRecord.create({
      data: {
        userId,
        amount: body.amount,
        nisab: body.nisab,
        type: body.type || "ZAKAT_MAL",
        paidAt: new Date(body.paidAt || Date.now()),
        notes: body.notes,
      },
    });
    return json(record, 201);
  }

  return json({ error: "Unknown action" }, 400);
});
