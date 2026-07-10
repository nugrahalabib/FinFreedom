import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error } from "@/lib/api-helpers";
import { hashPassword, createSession } from "@/lib/auth";
import { createTrialUser } from "@/lib/user-setup";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();
    if (!email || !password) return error("Email and password required");
    if (password.length < 8) return error("Password minimal 8 karakter");

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return error("Email already registered", 409);

    const user = await createTrialUser({
      email,
      name,
      passwordHash: await hashPassword(password),
    });

    await createSession(user.id, user.email);
    return json({ id: user.id, email: user.email, name: user.name }, 201);
  } catch (e) {
    console.error(e);
    return error("Registration failed", 500);
  }
}
