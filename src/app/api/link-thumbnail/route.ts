import { NextResponse } from "next/server";
import { getThumbnailUrl } from "@/lib/thumbnails";

function fallbackSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#11141d"/>
  <rect x="0" y="0" width="960" height="540" fill="url(#g)"/>
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#9b5cff" stop-opacity="0.35"/>
      <stop offset="0.55" stop-color="#11141d" stop-opacity="0.65"/>
      <stop offset="1" stop-color="#ff4fd8" stop-opacity="0.24"/>
    </linearGradient>
  </defs>
</svg>`;
}

function getMetaImage(html: string) {
  const metaTags = html.match(/<meta\s+[^>]*>/gi) ?? [];

  for (const tag of metaTags) {
    const key =
      tag.match(/\sproperty=["']([^"']+)["']/i)?.[1] ??
      tag.match(/\sname=["']([^"']+)["']/i)?.[1] ??
      "";
    const content = tag.match(/\scontent=["']([^"']+)["']/i)?.[1];

    if (content && ["og:image", "twitter:image", "twitter:image:src"].includes(key.toLowerCase())) {
      return content;
    }
  }

  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get("url") ?? "";
  const directThumbnail = getThumbnailUrl(targetUrl);

  if (directThumbnail) {
    return NextResponse.redirect(directThumbnail, 307);
  }

  try {
    const parsedTarget = new URL(targetUrl);
    const response = await fetch(parsedTarget, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; DopamingPreview/1.0; +https://dopaming.example)"
      },
      signal: AbortSignal.timeout(2500)
    });
    const html = await response.text();
    const image = getMetaImage(html);

    if (image) {
      return NextResponse.redirect(new URL(image, parsedTarget).toString(), 307);
    }
  } catch {
    // Fall through to a deterministic local preview.
  }

  return new Response(fallbackSvg(), {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=3600"
    }
  });
}
