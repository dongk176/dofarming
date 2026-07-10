import { NextResponse } from "next/server";
import { demoDetail } from "@/lib/demo-data";
import { getPrisma } from "@/lib/db";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const prisma = getPrisma();

  if (!prisma) {
    const item = demoDetail(id);

    if (!item) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    return NextResponse.redirect(item.url);
  }

  const recommendation = await prisma.recommendation.findFirst({
    where: {
      id,
      isHidden: false
    },
    select: {
      url: true
    }
  });

  if (!recommendation) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  await prisma.recommendation.update({
    where: { id },
    data: {
      sourceClickCount: {
        increment: 1
      },
      viewCount: {
        increment: 1
      }
    }
  });

  return NextResponse.redirect(recommendation.url);
}
