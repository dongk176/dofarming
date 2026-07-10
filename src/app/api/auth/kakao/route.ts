import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { KAKAO_OAUTH_STATE_COOKIE } from "@/lib/constants";
import { buildKakaoAuthorizeUrl, getKakaoRedirectUri } from "@/lib/kakao-auth";

export async function GET(request: Request) {
  const state = randomBytes(32).toString("base64url");
  const redirectUri = getKakaoRedirectUri(request);
  const authorizeUrl = buildKakaoAuthorizeUrl({ redirectUri, state });
  const cookieStore = await cookies();

  cookieStore.set(KAKAO_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/kakao",
    maxAge: 60 * 10
  });

  return NextResponse.redirect(authorizeUrl);
}
