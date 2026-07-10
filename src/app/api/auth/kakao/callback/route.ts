import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { KAKAO_OAUTH_STATE_COOKIE } from "@/lib/constants";
import { requirePrisma } from "@/lib/db";
import { exchangeKakaoCode, fetchKakaoUser, getKakaoRedirectUri } from "@/lib/kakao-auth";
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
  const savedState = cookieStore.get(KAKAO_OAUTH_STATE_COOKIE)?.value;

  cookieStore.set(KAKAO_OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/kakao",
    expires: new Date(0)
  });

  if (!code || !state || !savedState || state !== savedState) {
    return loginRedirect(request, "kakao_state");
  }

  try {
    const redirectUri = getKakaoRedirectUri(request);
    const accessToken = await exchangeKakaoCode({ code, redirectUri });
    const kakaoUser = await fetchKakaoUser(accessToken);
    const prisma = requirePrisma();
    const user = await prisma.user.upsert({
      where: {
        username: `kakao:${kakaoUser.kakaoId}`
      },
      update: {
        nickname: kakaoUser.nickname,
        profileImageUrl: kakaoUser.profileImageUrl,
        updatedAt: new Date()
      },
      create: {
        username: `kakao:${kakaoUser.kakaoId}`,
        nickname: kakaoUser.nickname,
        profileImageUrl: kakaoUser.profileImageUrl,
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
    console.error("[kakao-login] callback failed", error);
    return loginRedirect(request, "kakao");
  }
}
