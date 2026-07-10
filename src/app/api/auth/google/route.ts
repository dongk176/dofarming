import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { GOOGLE_OAUTH_STATE_COOKIE } from "@/lib/constants";
import { buildGoogleAuthorizeUrl, getGoogleRedirectUri } from "@/lib/google-auth";

export async function GET(request: Request) {
  const state = randomBytes(32).toString("base64url");
  const redirectUri = getGoogleRedirectUri(request);
  const authorizeUrl = buildGoogleAuthorizeUrl({ redirectUri, state });
  const cookieStore = await cookies();

  cookieStore.set(GOOGLE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/google",
    maxAge: 60 * 10
  });

  return NextResponse.redirect(authorizeUrl);
}
