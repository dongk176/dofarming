"use client";

import { useEffect, useRef, useState } from "react";
import { RecommendationCard } from "@/components/RecommendationCard";
import type { FeedItem } from "@/lib/types";

const pageSize = 36;

function buildRecommendationsUrl({
  sort,
  platform,
  tag,
  offset
}: {
  sort: string;
  platform: string;
  tag: string;
  offset: number;
}) {
  const params = new URLSearchParams({
    limit: String(pageSize),
    offset: String(offset)
  });

  if (sort) {
    params.set("sort", sort);
  }

  if (platform) {
    params.set("platform", platform);
  }

  if (tag) {
    params.set("tag", tag);
  }

  return `/api/recommendations?${params.toString()}`;
}

export function InfiniteRecommendationGrid({
  initialItems,
  initialHasMore,
  initialNextOffset,
  sort,
  platform,
  tag
}: {
  initialItems: FeedItem[];
  initialHasMore: boolean;
  initialNextOffset: number;
  sort: string;
  platform: string;
  tag: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [nextOffset, setNextOffset] = useState(initialNextOffset);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setItems(initialItems);
    setHasMore(initialHasMore);
    setNextOffset(initialNextOffset);
    setLoading(false);
  }, [initialHasMore, initialItems, initialNextOffset, platform, sort, tag]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasMore || loading) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          return;
        }

        setLoading(true);
        fetch(buildRecommendationsUrl({ sort, platform, tag, offset: nextOffset }))
          .then((response) => {
            if (!response.ok) {
              throw new Error("Failed to load recommendations");
            }

            return response.json() as Promise<{
              recommendations: FeedItem[];
              nextOffset: number;
              hasMore: boolean;
            }>;
          })
          .then((data) => {
            setItems((current) => {
              const existingIds = new Set(current.map((item) => item.id));
              const nextItems = data.recommendations.filter((item) => !existingIds.has(item.id));
              return [...current, ...nextItems];
            });
            setNextOffset(data.nextOffset);
            setHasMore(data.hasMore);
          })
          .catch(() => {
            setHasMore(false);
          })
          .finally(() => {
            setLoading(false);
          });
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, nextOffset, platform, sort, tag]);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <RecommendationCard item={item} key={item.id} singleLineText />
        ))}
      </div>

      <div ref={sentinelRef} className="flex min-h-12 items-center justify-center">
        {loading ? <span className="text-[13px] text-zinc-400">불러오는 중</span> : null}
      </div>
    </section>
  );
}
