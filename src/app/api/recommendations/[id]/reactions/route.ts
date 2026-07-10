import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-utils";
import { ANONYMOUS_REACTION_COOKIE } from "@/lib/constants";
import { getPrisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import type { ReactionType } from "@/lib/types";
import { reactionSchema } from "@/lib/validators";

const anonymousReactionTtlSeconds = 60 * 60 * 24 * 365;
const anonymousReactionTypes = new Set<ReactionType>(["boredom_escaped", "dopamine_hit", "watched"]);

function canReactAnonymously(type: ReactionType) {
  return anonymousReactionTypes.has(type);
}

async function getAnonymousReactionId(options: { create: boolean }) {
  const cookieStore = await cookies();
  const existing = cookieStore.get(ANONYMOUS_REACTION_COOKIE)?.value;

  if (existing) {
    return { anonymousId: existing, shouldSetCookie: false };
  }

  if (!options.create) {
    return { anonymousId: null, shouldSetCookie: false };
  }

  return { anonymousId: `anon_${randomUUID()}`, shouldSetCookie: true };
}

function setAnonymousReactionCookie(response: NextResponse, anonymousId: string) {
  response.cookies.set(ANONYMOUS_REACTION_COOKIE, anonymousId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: anonymousReactionTtlSeconds
  });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = reactionSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid reaction body");
  }

  const user = await getCurrentUser();
  const type = body.data.type;

  if (user?.isBanned) {
    return jsonError(403, "BANNED_USER", "Banned users cannot react");
  }

  if (!user && !canReactAnonymously(type)) {
    return jsonError(401, "UNAUTHORIZED", "Login is required for this reaction");
  }

  const prisma = getPrisma();

  if (!prisma) {
    const anonymous = user ? null : await getAnonymousReactionId({ create: true });
    const response = NextResponse.json(
      {
        demo: true,
        active: true,
        changed: true,
        reaction: {
          id: `demo-reaction:${user?.id ?? anonymous?.anonymousId}:${id}:${type}`,
          userId: user?.id ?? anonymous?.anonymousId,
          recommendationId: id,
          type
        }
      },
      { status: 201 }
    );

    if (anonymous?.anonymousId && anonymous.shouldSetCookie) {
      setAnonymousReactionCookie(response, anonymous.anonymousId);
    }

    return response;
  }

  if (!user) {
    const { anonymousId, shouldSetCookie } = await getAnonymousReactionId({ create: true });

    if (!anonymousId) {
      return jsonError(500, "ANONYMOUS_ID_FAILED", "Anonymous reaction id was not created");
    }

    const existing = await prisma.anonymousReaction.findUnique({
      where: {
        anonymousId_recommendationId_type: {
          anonymousId,
          recommendationId: id,
          type
        }
      }
    });

    const response = existing
      ? NextResponse.json({ active: true, changed: false, reaction: existing })
      : NextResponse.json(
          {
            active: true,
            changed: true,
            reaction: await prisma.anonymousReaction.create({
              data: {
                anonymousId,
                recommendationId: id,
                type
              }
            })
          },
          { status: 201 }
        );

    if (shouldSetCookie) {
      setAnonymousReactionCookie(response, anonymousId);
    }

    return response;
  }

  const existing = await prisma.reaction.findUnique({
    where: {
      userId_recommendationId_type: {
        userId: user.id,
        recommendationId: id,
        type
      }
    }
  });

  if (existing) {
    return NextResponse.json({ active: true, changed: false, reaction: existing });
  }

  const reaction = await prisma.reaction.create({
    data: {
      userId: user.id,
      recommendationId: id,
      type
    }
  });

  return NextResponse.json({ active: true, changed: true, reaction }, { status: 201 });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = reactionSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid reaction body");
  }

  const user = await getCurrentUser();
  const type = body.data.type;

  if (user?.isBanned) {
    return jsonError(403, "BANNED_USER", "Banned users cannot react");
  }

  if (!user && !canReactAnonymously(type)) {
    return jsonError(401, "UNAUTHORIZED", "Login is required for this reaction");
  }

  const prisma = getPrisma();

  if (!prisma) {
    return NextResponse.json({ demo: true, active: false, changed: true });
  }

  if (!user) {
    const { anonymousId } = await getAnonymousReactionId({ create: false });

    if (!anonymousId) {
      return NextResponse.json({ active: false, changed: false });
    }

    const result = await prisma.anonymousReaction.deleteMany({
      where: {
        anonymousId,
        recommendationId: id,
        type
      }
    });

    return NextResponse.json({ active: false, changed: result.count > 0 });
  }

  const result = await prisma.reaction.deleteMany({
    where: {
      userId: user.id,
      recommendationId: id,
      type
    }
  });

  return NextResponse.json({ active: false, changed: result.count > 0 });
}
