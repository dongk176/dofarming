import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";
import { getPrisma } from "@/lib/db";
import type { PublicUser } from "@/lib/types";

const sessionTtlDays = 30;
const localSessionPrefix = "local";
const devSessionSecret = "dopaming-dev-session-secret-change-before-production";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (secret && secret.length >= 32) {
    return secret;
  }

  if (process.env.NODE_ENV !== "production") {
    return devSessionSecret;
  }

  return null;
}

function sign(rawToken: string, secret: string) {
  return createHmac("sha256", secret).update(rawToken).digest("base64url");
}

function encodeSessionToken(rawToken: string, secret: string) {
  return `${rawToken}.${sign(rawToken, secret)}`;
}

function decodeSessionToken(cookieValue: string, secret: string) {
  const [rawToken, signature] = cookieValue.split(".");

  if (!rawToken || !signature) {
    return null;
  }

  const expected = sign(rawToken, secret);
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== actualBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(expectedBuffer, actualBuffer)) {
    return null;
  }

  return rawToken;
}

function encodeLocalSession(user: PublicUser, expiresAt: Date, secret: string) {
  const payload = Buffer.from(JSON.stringify({ ...user, expiresAt: expiresAt.toISOString() })).toString("base64url");
  const signedValue = `${localSessionPrefix}.${payload}`;
  return `${signedValue}.${sign(signedValue, secret)}`;
}

function decodeLocalSession(cookieValue: string, secret: string): PublicUser | null {
  const [prefix, payload, signature] = cookieValue.split(".");

  if (prefix !== localSessionPrefix || !payload || !signature) {
    return null;
  }

  const signedValue = `${prefix}.${payload}`;
  const expected = sign(signedValue, secret);
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== actualBuffer.length || !timingSafeEqual(expectedBuffer, actualBuffer)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as PublicUser & { expiresAt?: string };

    if (!decoded.expiresAt || new Date(decoded.expiresAt) < new Date()) {
      return null;
    }

    return {
      id: decoded.id,
      nickname: decoded.nickname,
      profileImageUrl: decoded.profileImageUrl ?? null,
      isBanned: Boolean(decoded.isBanned),
      onboardingCompleted: Boolean(decoded.onboardingCompleted)
    };
  } catch {
    return null;
  }
}

function sessionExpiresAt() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + sessionTtlDays);
  return expiresAt;
}

function toPublicUser(user: {
  id: string;
  nickname: string;
  profileImageUrl: string | null;
  isBanned: boolean;
  preferences: { onboardingCompleted: boolean } | null;
}): PublicUser {
  return {
    id: user.id,
    nickname: user.nickname,
    profileImageUrl: user.profileImageUrl,
    isBanned: user.isBanned,
    onboardingCompleted: user.preferences?.onboardingCompleted ?? false
  };
}

export async function issueSession(params: {
  userId: string;
  userAgent?: string | null;
  ipAddress?: string | null;
}) {
  const prisma = getPrisma();
  const secret = getSessionSecret();

  if (!prisma || !secret) {
    throw new Error("Session storage is not configured");
  }

  const rawToken = randomBytes(48).toString("base64url");
  const expiresAt = sessionExpiresAt();

  await prisma.refreshToken.create({
    data: {
      userId: params.userId,
      tokenHash: hashToken(rawToken),
      familyId: randomUUID(),
      expiresAt,
      userAgent: params.userAgent ?? undefined,
      ipAddress: params.ipAddress ?? undefined
    }
  });

  return {
    cookieValue: encodeSessionToken(rawToken, secret),
    expiresAt
  };
}

export async function issueLocalSession(params: { username: string }) {
  const secret = getSessionSecret();

  if (!secret) {
    throw new Error("SESSION_SECRET is not configured");
  }

  const expiresAt = sessionExpiresAt();
  const user: PublicUser = {
    id: `local:${params.username}`,
    nickname: params.username,
    profileImageUrl: null,
    isBanned: false,
    onboardingCompleted: true
  };

  return {
    cookieValue: encodeLocalSession(user, expiresAt, secret),
    expiresAt,
    user
  };
}

export async function setSessionCookie(cookieValue: string, expiresAt: Date) {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt
  });
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE)?.value;
  const prisma = getPrisma();
  const secret = getSessionSecret();

  if (!cookieValue || !secret) {
    return null;
  }

  const localUser = decodeLocalSession(cookieValue, secret);

  if (localUser) {
    return localUser;
  }

  if (!prisma) {
    return null;
  }

  const rawToken = decodeSessionToken(cookieValue, secret);

  if (!rawToken) {
    return null;
  }

  const session = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: {
      user: {
        include: {
          preferences: true
        }
      }
    }
  });

  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    return null;
  }

  return toPublicUser(session.user);
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Response(JSON.stringify({ error: "UNAUTHORIZED" }), {
      status: 401,
      headers: { "content-type": "application/json" }
    });
  }

  if (user.isBanned) {
    throw new Response(JSON.stringify({ error: "BANNED_USER" }), {
      status: 403,
      headers: { "content-type": "application/json" }
    });
  }

  return user;
}

export async function revokeCurrentSession() {
  const prisma = getPrisma();
  const secret = getSessionSecret();
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE)?.value;

  if (prisma && secret && cookieValue) {
    const rawToken = decodeSessionToken(cookieValue, secret);

    if (rawToken) {
      await prisma.refreshToken.updateMany({
        where: {
          tokenHash: hashToken(rawToken),
          revokedAt: null
        },
        data: {
          revokedAt: new Date()
        }
      });
    }
  }

  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
}
