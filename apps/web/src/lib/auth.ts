import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@finfreedom/database";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "finfreedom-dev-secret"
);

export const SESSION_COOKIE = "finfreedom_session";
const SESSION_DURATION = 7 * 24 * 60 * 60;

export interface SessionPayload {
  userId: string;
  email: string;
  sessionId: string;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, email: string, meta?: { userAgent?: string; ip?: string }) {
  const session = await prisma.session.create({
    data: {
      userId,
      sessionToken: crypto.randomUUID(),
      expires: new Date(Date.now() + SESSION_DURATION * 1000),
      userAgent: meta?.userAgent,
      ipAddress: meta?.ip,
    },
  });

  const token = await new SignJWT({
    userId,
    email,
    sessionId: session.id,
  } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(JWT_SECRET);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION,
    path: "/",
  });

  return { token, session };
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const session = payload as unknown as SessionPayload;

    const dbSession = await prisma.session.findUnique({
      where: { id: session.sessionId },
    });

    if (!dbSession || dbSession.expires < new Date()) return null;
    return session;
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function destroySession() {
  const session = await getSession();
  if (session) {
    await prisma.session.delete({ where: { id: session.sessionId } }).catch(() => {});
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function authenticateAgentToken(token: string) {
  const crypto = await import("crypto");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const agentToken = await prisma.agentToken.findFirst({
    where: { tokenHash, isRevoked: false, expiresAt: { gt: new Date() } },
    include: { user: true },
  });

  if (!agentToken) return null;

  await prisma.agentToken.update({
    where: { id: agentToken.id },
    data: { lastUsedAt: new Date() },
  });

  return {
    userId: agentToken.userId,
    scopes: agentToken.scopes.split(","),
    requireConfirm: agentToken.requireConfirm,
    agentName: agentToken.name,
  };
}
