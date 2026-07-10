import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getGoogleAuthUrl, GOOGLE_OAUTH_STATE_COOKIE, isGoogleAuthConfigured } from "@/lib/google-auth";

export async function GET() {
  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(new URL("/login?error=google_not_configured", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"));
  }

  const state = crypto.randomUUID();
  const cookieStore = await cookies();
  cookieStore.set(GOOGLE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return NextResponse.redirect(getGoogleAuthUrl(state));
}
