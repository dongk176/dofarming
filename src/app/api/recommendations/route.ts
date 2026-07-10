import { NextResponse } from "next/server";
import { getRequiredApiUser, getRequiredPrismaResponse, jsonError } from "@/lib/api-utils";
import { validateRecommendationLink } from "@/lib/link-validation";
import { getFeedItems } from "@/lib/recommendations";
import { createRecommendationSchema } from "@/lib/validators";

function parseBoundedNumber(value: string | null, fallback: number, min: number, max: number) {
  const parsed = Number(value ?? fallback);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.min(Math.max(Math.floor(parsed), min), max);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sort = url.searchParams.get("sort") ?? "latest";
  const tag = url.searchParams.get("tag") ?? undefined;
  const platform = url.searchParams.get("platform") ?? undefined;
  const limit = parseBoundedNumber(url.searchParams.get("limit"), 36, 1, 60);
  const offset = parseBoundedNumber(url.searchParams.get("offset"), 0, 0, Number.MAX_SAFE_INTEGER);
  const items = await getFeedItems({ sort, tag, platform, offset, limit: limit + 1 });
  const recommendations = items.slice(0, limit);

  return NextResponse.json({
    recommendations,
    nextOffset: offset + recommendations.length,
    hasMore: items.length > limit
  });
}

export async function POST(request: Request) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { prisma, response } = getRequiredPrismaResponse();

  if (!prisma) {
    return response;
  }

  const body = createRecommendationSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid recommendation body");
  }

  const linkValidation = validateRecommendationLink(body.data.url, body.data.platform);

  if (!linkValidation.ok) {
    return jsonError(400, "INVALID_LINK", linkValidation.message);
  }

  const recommendation = await prisma.recommendation.create({
    data: {
      userId: user.id,
      title: body.data.title,
      url: linkValidation.normalizedUrl,
      platform: body.data.platform,
      estimatedDuration: null,
      shortReason: body.data.shortReason,
      spoilerLevel: body.data.spoilerLevel,
      tags: {
        create: [
          ...body.data.situationTags.map((tagValue) => ({ tagType: "situation" as const, tagValue })),
          ...body.data.dopamineTags.map((tagValue) => ({ tagType: "dopamine" as const, tagValue }))
        ]
      }
    }
  });

  return NextResponse.json({ id: recommendation.id }, { status: 201 });
}
