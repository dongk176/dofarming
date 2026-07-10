import Link from "next/link";
import { Trophy } from "lucide-react";
import { PlatformLogo } from "@/components/PlatformLogo";
import { getPopularScore } from "@/lib/recommendations";
import type { FeedItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TodayRanking({ items, className, maxItems = 5 }: { items: FeedItem[]; className?: string; maxItems?: number }) {
  const ranked = [...items].sort((a, b) => getPopularScore(b) - getPopularScore(a)).slice(0, maxItems);

  return (
    <section className={cn("border border-white/10 bg-surface-raised p-4", className)}>
      <div className="flex items-center gap-2 text-[15px] font-bold text-white">
        <Trophy size={17} />
        오늘의 도파민 랭킹
      </div>
      <div className="mt-3 space-y-3">
        {ranked.map((item, index) => (
          <Link className="grid grid-cols-[24px_1fr] gap-2 text-[13px]" href={`/recommendations/${item.id}`} key={item.id}>
            <span className="text-dopamine-lime">{index + 1}</span>
            <span className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <span className="line-clamp-1 text-zinc-200">{item.title}</span>
              <span className="inline-flex shrink-0 items-center">
                <PlatformLogo platform={item.platform} size={18} />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
