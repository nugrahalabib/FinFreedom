import { NextRequest } from "next/server";
import { json, withAuthNoParams } from "@/lib/api-helpers";
import { importCSVTransactions } from "@/lib/services/import";

export const POST = withAuthNoParams(async (req, { userId }) => {
  const formData = await req.formData();
  const file = formData.get("file") as File;
  const accountId = formData.get("accountId") as string;
  const defaultCategoryId = formData.get("defaultCategoryId") as string | null;

  if (!file || !accountId) {
    return json({ error: "File and accountId required" }, 400);
  }

  const content = await file.text();
  const result = await importCSVTransactions(
    userId,
    accountId,
    content,
    defaultCategoryId || undefined
  );

  return json(result);
});
