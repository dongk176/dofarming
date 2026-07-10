import { NextResponse } from "next/server";
import { demoDetail } from "@/lib/demo-data";
import { getPrisma } from "@/lib/db";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const prisma = getPrisma();

  if (!prisma) {
    return NextResponse.json({ demo: true, ok: Boolean(demoDetail(id)) });
  }

  const result = await prisma.recommendation.updateMany({
    where: {
      id,
      isHidden: false
    },
    data: {
      viewCount: {
        increment: 1
      }
    }
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
