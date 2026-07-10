import { NextResponse } from "next/server";
import { getRecommendationDetail } from "@/lib/recommendations";
import { jsonError } from "@/lib/api-utils";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const recommendation = await getRecommendationDetail(id);

  if (!recommendation) {
    return jsonError(404, "NOT_FOUND", "Recommendation not found");
  }

  return NextResponse.json({ recommendation });
}
