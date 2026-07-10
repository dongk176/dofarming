import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { GOOGLE_OAUTH_STATE_COOKIE } from "@/lib/constants";
import { requirePrisma } from "@/lib/db";
import { exchangeGoogleCode, fetchGoogleUser, getGoogleRedirectUri } from "@/lib/google-auth";
import { issueSession, setSessionCookie } from "@/lib/session";

function loginRedirect(request: Request, reason: string) {
  const url = new URL("/login", request.url);
  url.searchParams.set("error", reason);
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;

  cookieStore.set(GOOGLE_OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/google",
    expires: new Date(0)
  });

  if (!code || !state || !savedState || state !== savedState) {
    return loginRedirect(request, "google_state");
  }

  try {
    const redirectUri = getGoogleRedirectUri(request);
    const accessToken = await exchangeGoogleCode({ code, redirectUri });
    const googleUser = await fetchGoogleUser(accessToken);
    const prisma = requirePrisma();
    const user = await prisma.user.upsert({
      where: {
        username: `google:${googleUser.googleId}`
      },
      update: {
        nickname: googleUser.nickname,
        profileImageUrl: googleUser.profileImageUrl,
        updatedAt: new Date()
      },
      create: {
        username: `google:${googleUser.googleId}`,
        nickname: googleUser.nickname,
        profileImageUrl: googleUser.profileImageUrl,
        preferences: {
          create: {
            onboardingCompleted: true
          }
        }
      },
      include: {
        preferences: true
      }
    });
    const session = await issueSession({
      userId: user.id,
      userAgent: request.headers.get("user-agent"),
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null
    });

    await setSessionCookie(session.cookieValue, session.expiresAt);

    return NextResponse.redirect(new URL("/", request.url));
  } catch (error) {
    console.error("[google-login] callback failed", error);
    return loginRedirect(request, "google");
  }
}
