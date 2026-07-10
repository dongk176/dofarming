import { FeedFilters } from "@/components/FeedFilters";
import { InfiniteRecommendationGrid } from "@/components/InfiniteRecommendationGrid";
import { TodayRanking } from "@/components/TodayRanking";
import { getFeedItems } from "@/lib/recommendations";

const feedPageSize = 36;

export default async function FeedPage({
  searchParams
}: {
  searchParams?: Promise<{ sort?: string; tag?: string; platform?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const sort = params.sort ?? "";
  const tag = params.tag ?? "";
  const platform = params.platform ?? "";
  const itemsWithLookahead = await getFeedItems({
    sort: sort || "latest",
    tag: tag || undefined,
    platform: platform || undefined,
    limit: feedPageSize + 1
  });
  const items = itemsWithLookahead.slice(0, feedPageSize);
  const hasMore = itemsWithLookahead.length > feedPageSize;

  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-5">
        <section>
          <h1 className="text-[24px] font-black text-white sm:text-[32px]">지금 볼 만한 것들</h1>
        </section>

        <FeedFilters platform={platform} sort={sort} tag={tag} />

        <InfiniteRecommendationGrid
          initialHasMore={hasMore}
          initialItems={items}
          initialNextOffset={items.length}
          platform={platform}
          sort={sort || "latest"}
          tag={tag}
        />
      </div>

      <aside className="hidden xl:block">
        <div className="sticky top-8">
          <TodayRanking items={items} maxItems={10} />
        </div>
      </aside>
    </div>
  );
}
