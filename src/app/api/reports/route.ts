import { NextResponse } from "next/server";
import { getRequiredApiUser, getRequiredPrismaResponse, jsonError } from "@/lib/api-utils";
import { reportSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { prisma, response } = getRequiredPrismaResponse();

  if (!prisma) {
    return response;
  }

  const body = reportSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid report body");
  }

  const report = await prisma.report.create({
    data: {
      reporterUserId: user.id,
      targetType: body.data.targetType,
      targetId: body.data.targetId,
      reason: body.data.reason,
      detail: body.data.detail
    }
  });

  return NextResponse.json({ report }, { status: 201 });
}
