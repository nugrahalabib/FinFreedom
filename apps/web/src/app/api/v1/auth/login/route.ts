import { NextRequest } from "next/server";
import { prisma } from "@finfreedom/database";
import { json, error } from "@/lib/api-helpers";
import { verifyPassword, createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return error("Email and password required");

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      if (user?.googleId) {
        return error("Akun ini menggunakan Google. Silakan masuk dengan Google.", 401);
      }
      return error("Invalid credentials", 401);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return error("Invalid credentials", 401);

    await createSession(user.id, user.email, {
      userAgent: req.headers.get("user-agent") || undefined,
    });

    return json({ id: user.id, email: user.email, name: user.name });
  } catch (e) {
    console.error(e);
    return error("Login failed", 500);
  }
}
