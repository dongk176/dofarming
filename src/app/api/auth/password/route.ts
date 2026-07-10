import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError } from "@/lib/api-utils";
import { getPrisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { issueLocalSession, issueSession, setSessionCookie } from "@/lib/session";

const passwordLoginSchema = z.object({
  username: z.string().trim().min(1).max(40),
  password: z.string().min(1).max(100)
});

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

export async function POST(request: Request) {
  const body = passwordLoginSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid login body");
  }

  const username = normalizeUsername(body.data.username);
  const prisma = getPrisma();

  if (!prisma) {
    if (process.env.NODE_ENV === "production") {
      return jsonError(503, "DATABASE_NOT_CONFIGURED", "Database is not configured");
    }

    const session = await issueLocalSession({ username });
    await setSessionCookie(session.cookieValue, session.expiresAt);

    return NextResponse.json({
      isNewUser: true,
      user: session.user,
      onboardingCompleted: true
    });
  }

  const existingUser = await prisma.user.findUnique({
    where: { username },
    include: { preferences: true }
  });

  let user = existingUser;
  let isNewUser = false;

  if (user) {
    if (!user.passwordHash || !(await verifyPassword(body.data.password, user.passwordHash))) {
      return jsonError(401, "INVALID_CREDENTIALS", "Invalid username or password");
    }

    user = await prisma.user.update({
      where: { id: user.id },
      data: { updatedAt: new Date() },
      include: { preferences: true }
    });
  } else {
    user = await prisma.user.create({
      data: {
        username,
        passwordHash: await hashPassword(body.data.password),
        nickname: username,
        preferences: {
          create: {
            onboardingCompleted: true
          }
        }
      },
      include: { preferences: true }
    });
    isNewUser = true;
  }

  const session = await issueSession({
    userId: user.id,
    userAgent: request.headers.get("user-agent"),
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null
  });

  await setSessionCookie(session.cookieValue, session.expiresAt);

  return NextResponse.json({
    isNewUser,
    user: {
      id: user.id,
      nickname: user.nickname,
      profileImageUrl: user.profileImageUrl
    },
    onboardingCompleted: user.preferences?.onboardingCompleted ?? true
  });
}
