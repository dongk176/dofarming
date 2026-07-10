import Link from "next/link";
import { PlatformLogo } from "@/components/PlatformLogo";
import { SaveButton } from "@/components/SaveButton";
import { RecommendationCardSpoilerText } from "@/components/RecommendationCardSpoilerText";
import type { FeedItem, SpoilerLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

function formatRelativeTime(value: string) {
  const diffMinutes = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / (1000 * 60)));

  if (diffMinutes < 1) {
    return "방금 전";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes}분 전`;
  }

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours < 24) {
    return `${diffHours}시간 전`;
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays < 30) {
    return `${diffDays}일 전`;
  }

  return `${Math.floor(diffDays / 30)}달 전`;
}

function getSpoilerNotice(spoilerLevel: SpoilerLevel) {
  if (spoilerLevel === "strong") {
    return "강한 스포가 있는 추천이에요";
  }

  if (spoilerLevel === "mild") {
    return "약한 스포가 있는 추천이에요";
  }

  return null;
}

export function RecommendationCard({ item, singleLineText = false }: { item: FeedItem; singleLineText?: boolean }) {
  const previewUrl = item.thumbnailUrl ?? `/api/link-thumbnail?url=${encodeURIComponent(item.url)}`;
  const reactionCount = item.boredomEscapedCount + item.dopamineHitCount + item.watchedCount + item.notForMeCount;
  const relativeCreatedAt = formatRelativeTime(item.createdAt);
  const spoilerNotice = getSpoilerNotice(item.spoilerLevel);
  const thumbnailStyle = {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.12)), url("${previewUrl}")`
  };

  return (
    <article className="flex min-h-[280px] flex-col">
      <Link
        aria-label={`${spoilerNotice ?? item.title} 상세 보기`}
        className="relative block aspect-video bg-black/30 bg-cover bg-center"
        href={`/recommendations/${item.id}`}
        style={thumbnailStyle}
      />

      <div className="flex flex-1 flex-col py-3">
        {spoilerNotice ? (
          <RecommendationCardSpoilerText
            notice={spoilerNotice}
            recommendationId={item.id}
            shortReason={item.shortReason}
            singleLineText={singleLineText}
            title={item.title}
          />
        ) : (
          <>
            <div>
              <Link
                href={`/recommendations/${item.id}`}
                className={cn("block min-w-0 text-[17px] font-bold leading-snug text-white hover:text-dopamine-lime", singleLineText && "truncate")}
              >
                {item.title}
              </Link>
            </div>

            <p className={cn("mt-1 text-[14px] leading-5 text-[#9c9c9c]", singleLineText && "truncate")}>{item.shortReason}</p>
          </>
        )}

        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-zinc-500">
          <span>조회수 {item.viewCount.toLocaleString("ko-KR")}</span>
          <span aria-hidden="true">·</span>
          <span>{relativeCreatedAt}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <img alt="" aria-hidden="true" className="h-4 w-4 object-contain" src="/images/reaction-badge-icon.png" />
            {reactionCount}
          </span>
        </p>

        <div className="pt-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <a
              href={`/api/recommendations/${item.id}/source-click`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 min-w-0 items-center justify-center gap-2.5 whitespace-nowrap bg-white/[0.06] text-[15px] font-bold text-zinc-100 transition hover:bg-white/[0.1]"
            >
              <PlatformLogo platform={item.platform} size={20} />
              {item.platform}
            </a>
            <SaveButton recommendationId={item.id} compact initialSaved={item.isSaved} />
          </div>
        </div>
      </div>
    </article>
  );
}
