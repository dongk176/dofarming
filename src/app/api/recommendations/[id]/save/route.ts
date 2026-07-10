import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getRequiredApiUser, getRequiredPrismaResponse } from "@/lib/api-utils";
import { DEMO_SAVES_COOKIE } from "@/lib/constants";
import {
  addDemoSavedRecommendationId,
  parseDemoSavedRecommendationIds,
  removeDemoSavedRecommendationId,
  serializeDemoSavedRecommendationIds
} from "@/lib/demo-saves";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { id } = await context.params;
  const { prisma } = getRequiredPrismaResponse();

  if (!prisma) {
    const cookieStore = await cookies();
    const savedIds = addDemoSavedRecommendationId(parseDemoSavedRecommendationIds(cookieStore.get(DEMO_SAVES_COOKIE)?.value), id);
    const response = NextResponse.json(
      {
        demo: true,
        save: {
          id: `demo-save:${user.id}:${id}`,
          userId: user.id,
          recommendationId: id
        }
      },
      { status: 201 }
    );

    response.cookies.set(DEMO_SAVES_COOKIE, serializeDemoSavedRecommendationIds(savedIds), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30
    });

    return response;
  }

  const save = await prisma.save.upsert({
    where: {
      userId_recommendationId: {
        userId: user.id,
        recommendationId: id
      }
    },
    update: {},
    create: {
      userId: user.id,
      recommendationId: id
    }
  });

  return NextResponse.json({ save }, { status: 201 });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { prisma } = getRequiredPrismaResponse();
  const { id } = await context.params;

  if (!prisma) {
    const cookieStore = await cookies();
    const savedIds = removeDemoSavedRecommendationId(parseDemoSavedRecommendationIds(cookieStore.get(DEMO_SAVES_COOKIE)?.value), id);
    const response = NextResponse.json({ demo: true, ok: true });

    response.cookies.set(DEMO_SAVES_COOKIE, serializeDemoSavedRecommendationIds(savedIds), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30
    });

    return response;
  }

  await prisma.save.deleteMany({
    where: {
      userId: user.id,
      recommendationId: id
    }
  });

  return NextResponse.json({ ok: true });
}
