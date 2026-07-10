import { platforms } from "@/lib/constants";

const platformHosts = {
  유튜브: ["youtube.com", "youtu.be"],
  넷플릭스: ["netflix.com"],
  티빙: ["tving.com"],
  쿠팡플레이: ["coupangplay.com"],
  디즈니플러스: ["disneyplus.com"],
  웨이브: ["wavve.com"]
} satisfies Record<(typeof platforms)[number], string[]>;

export type RecommendationLinkValidation =
  | { ok: true; normalizedUrl: string }
  | { ok: false; message: string };

function matchesHost(hostname: string, allowedHost: string) {
  return hostname === allowedHost || hostname.endsWith(`.${allowedHost}`);
}

export function validateRecommendationLink(rawUrl: string, platform: string): RecommendationLinkValidation {
  const trimmedUrl = rawUrl.trim();

  if (!trimmedUrl) {
    return { ok: false, message: "원본 링크를 입력해주세요." };
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(trimmedUrl);
  } catch {
    return { ok: false, message: "링크를 확인해주세요." };
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return { ok: false, message: "링크를 확인해주세요." };
  }

  const allowedHosts = platformHosts[platform as keyof typeof platformHosts];

  if (!allowedHosts) {
    return { ok: false, message: "지원하는 플랫폼의 링크인지 확인해주세요." };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const isAllowedHost = allowedHosts.some((allowedHost) => matchesHost(hostname, allowedHost));

  if (!isAllowedHost) {
    return { ok: false, message: `${platform}의 공식 링크인지 확인해주세요.` };
  }

  return { ok: true, normalizedUrl: parsedUrl.toString() };
}
