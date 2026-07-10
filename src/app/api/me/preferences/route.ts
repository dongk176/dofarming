import { NextResponse } from "next/server";
import { getRequiredApiUser, getRequiredPrismaResponse, jsonError } from "@/lib/api-utils";
import { preferencesSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { prisma, response } = getRequiredPrismaResponse();

  if (!prisma) {
    return response;
  }

  const body = preferencesSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid preferences body");
  }

  const preferences = await prisma.userPreference.upsert({
    where: {
      userId: user.id
    },
    update: body.data,
    create: {
      userId: user.id,
      ...body.data
    }
  });

  return NextResponse.json({ preferences });
}
