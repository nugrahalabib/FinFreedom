import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, withAuthNoParams } from "@/lib/api-helpers";

export const GET = withAuthNoParams(async (req, { userId }) => {
  const view = new URL(req.url).searchParams.get("view");

  const [categories, user] = await Promise.all([
    prisma.category.findMany({
      where: { userId },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { islamicMode: true } }),
  ]);

  let filtered = categories.filter((c) => !c.isHidden);
  if (user?.islamicMode) {
    filtered = filtered.filter(
      (c) => !/bunga|interest|riba|kredit konvensional/i.test(c.name)
    );
  }

  if (view === "tree") {
    const buildTree = (parentId: string | null): typeof filtered => {
      return filtered
        .filter((c) => c.parentId === parentId)
        .map((c) => ({ ...c, children: buildTree(c.id) }));
    };
    return json(buildTree(null));
  }

  return json(filtered);
});

export const POST = withAuthNoParams(async (req, { userId }) => {
  const body = await req.json();
  const category = await prisma.category.create({
    data: { userId, ...body },
  });
  return json(category, 201);
});
