import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getRequiredApiUser, getRequiredPrismaResponse, jsonError } from "@/lib/api-utils";
import { DEMO_COMMENTS_COOKIE } from "@/lib/constants";
import { addDemoComment, parseDemoComments, serializeDemoComments } from "@/lib/demo-comments";
import { commentSchema } from "@/lib/validators";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { user, response: authResponse } = await getRequiredApiUser();

  if (!user) {
    return authResponse;
  }

  const { id } = await context.params;
  const body = commentSchema.safeParse(await request.json());

  if (!body.success) {
    return jsonError(400, "INVALID_BODY", "Invalid comment body");
  }

  const { prisma } = getRequiredPrismaResponse();

  if (!prisma) {
    const cookieStore = await cookies();
    const demoComment = {
      id: `demo-comment:${randomUUID()}`,
      recommendationId: id,
      body: body.data.body,
      spoilerLevel: body.data.spoilerLevel,
      createdAt: new Date().toISOString(),
      nickname: user.nickname
    };
    const comments = addDemoComment(parseDemoComments(cookieStore.get(DEMO_COMMENTS_COOKIE)?.value), demoComment);
    const response = NextResponse.json(
      {
        demo: true,
        comment: {
          id: demoComment.id,
          body: demoComment.body,
          spoilerLevel: demoComment.spoilerLevel,
          createdAt: demoComment.createdAt,
          user: {
            nickname: demoComment.nickname
          }
        }
      },
      { status: 201 }
    );

    response.cookies.set(DEMO_COMMENTS_COOKIE, serializeDemoComments(comments), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30
    });

    return response;
  }

  const comment = await prisma.comment.create({
    data: {
      userId: user.id,
      recommendationId: id,
      body: body.data.body,
      spoilerLevel: body.data.spoilerLevel
    }
  });

  return NextResponse.json({ comment }, { status: 201 });
}
