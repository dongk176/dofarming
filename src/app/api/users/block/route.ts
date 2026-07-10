import { NextResponse } from "next/server";
import { getRequiredApiUser, getRequiredPrismaResponse, jsonError } from "@/lib/api-utils";
import { blockUserSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { prisma, response } = getRequiredPrismaResponse();

  if (!prisma) {
    return response;
  }

  const body = blockUserSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid block body");
  }

  if (body.data.blockedUserId === user.id) {
    return jsonError(400, "CANNOT_BLOCK_SELF", "Cannot block yourself");
  }

  const blockedUser = await prisma.user.findUnique({
    where: {
      id: body.data.blockedUserId
    },
    select: {
      id: true
    }
  });

  if (!blockedUser) {
    return jsonError(404, "USER_NOT_FOUND", "User not found");
  }

  const block = await prisma.userBlock.upsert({
    where: {
      blockerUserId_blockedUserId: {
        blockerUserId: user.id,
        blockedUserId: body.data.blockedUserId
      }
    },
    update: {},
    create: {
      blockerUserId: user.id,
      blockedUserId: body.data.blockedUserId
    }
  });

  return NextResponse.json({ block, blocked: true }, { status: 201 });
}

