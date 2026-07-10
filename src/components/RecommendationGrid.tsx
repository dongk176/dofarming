import { RecommendationCard } from "@/components/RecommendationCard";
import type { FeedItem } from "@/lib/types";

export function RecommendationGrid({ items }: { items: FeedItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <RecommendationCard item={item} key={item.id} />
      ))}
    </div>
  );
}
