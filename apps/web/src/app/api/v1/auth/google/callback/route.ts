import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@finfreedom/database";
import { createSession } from "@/lib/auth";
import {
  exchangeGoogleCode,
  fetchGoogleUserInfo,
  GOOGLE_OAUTH_STATE_COOKIE,
  isGoogleAuthConfigured,
} from "@/lib/google-auth";
import { createTrialUser, seedDefaultCategories } from "@/lib/user-setup";

function redirectWithError(code: string, baseUrl: string) {
  return NextResponse.redirect(new URL(`/login?error=${code}`, baseUrl));
}

export async function GET(req: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;

  if (!isGoogleAuthConfigured()) {
    return redirectWithError("google_not_configured", baseUrl);
  }

  const { searchParams } = req.nextUrl;
  const error = searchParams.get("error");
  if (error) {
    return redirectWithError("google_denied", baseUrl);
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(GOOGLE_OAUTH_STATE_COOKIE);

  if (!code || !state || !savedState || state !== savedState) {
    return redirectWithError("google_invalid_state", baseUrl);
  }

  try {
    const accessToken = await exchangeGoogleCode(code);
    const profile = await fetchGoogleUserInfo(accessToken);

    let user =
      (await prisma.user.findUnique({ where: { googleId: profile.googleId } })) ||
      (await prisma.user.findUnique({ where: { email: profile.email } }));

    if (user) {
      if (user.googleId && user.googleId !== profile.googleId) {
        return redirectWithError("google_account_mismatch", baseUrl);
      }

      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: profile.googleId,
            name: user.name || profile.name,
            image: profile.picture || user.image,
            emailVerified: new Date(),
          },
        });
      }

      await seedDefaultCategories(user.id);
    } else {
      user = await createTrialUser({
        email: profile.email,
        name: profile.name,
        image: profile.picture,
        googleId: profile.googleId,
      });
    }

    await createSession(user.id, user.email, {
      userAgent: req.headers.get("user-agent") || undefined,
    });

    return NextResponse.redirect(new URL("/dashboard", baseUrl));
  } catch (e) {
    console.error("Google OAuth callback error:", e);
    return redirectWithError("google_failed", baseUrl);
  }
}
