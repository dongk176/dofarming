import { NextResponse } from "next/server";
import { demoDetail } from "@/lib/demo-data";
import { getAppOpenTarget, renderAppOpenFallbackPage } from "@/lib/deep-links";
import { getPrisma } from "@/lib/db";

function openSourceUrl(url: string, platform: string, userAgent: string) {
  const appOpenTarget = getAppOpenTarget({ url, platform, userAgent });

  if (!appOpenTarget) {
    return NextResponse.redirect(url);
  }

  return new NextResponse(renderAppOpenFallbackPage(appOpenTarget), {
    headers: {
      "cache-control": "no-store, max-age=0",
      "content-type": "text/html; charset=utf-8"
    }
  });
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const userAgent = request.headers.get("user-agent") ?? "";
  const prisma = getPrisma();

  if (!prisma) {
    const item = demoDetail(id);

    if (!item) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }

    return openSourceUrl(item.url, item.platform, userAgent);
  }

  const recommendation = await prisma.recommendation.findFirst({
    where: {
      id,
      isHidden: false
    },
    select: {
      platform: true,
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

  return openSourceUrl(recommendation.url, recommendation.platform, userAgent);
}
