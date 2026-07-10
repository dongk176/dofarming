import { dummyRecommendations, getDummyStats, getDummyTags } from "@/lib/dummy-recommendations";
import { getThumbnailUrl } from "@/lib/thumbnails";
import type { FeedItem, RecommendationDetail } from "@/lib/types";

const nowMs = Date.parse("2026-07-09T12:00:00.000Z");
const fallbackRecommender = "도파민 배달부";
const recommenders = [fallbackRecommender, "클립 발굴왕", "OTT 탐험가", "심심구조대", "추천 큐레이터"];

export const demoFeedItems: FeedItem[] = dummyRecommendations.map((item, index) => {
  const tags = getDummyTags(item);
  const stats = getDummyStats(index);

  return {
    id: `demo-${String(index + 1).padStart(2, "0")}`,
    title: item.title,
    url: item.url,
    thumbnailUrl: getThumbnailUrl(item.url),
    platform: item.platform,
    estimatedDuration: null,
    shortReason: item.shortReason,
    spoilerLevel: "none",
    recommender: recommenders[index % recommenders.length] ?? fallbackRecommender,
    situationTags: tags.situationTags,
    dopamineTags: tags.dopamineTags,
    boredomEscapedCount: stats.boredomEscapedCount,
    dopamineHitCount: stats.dopamineHitCount,
    notForMeCount: stats.notForMeCount,
    watchedCount: stats.watchedCount,
    saveCount: stats.saveCount,
    isSaved: false,
    commentCount: stats.commentCount,
    sourceClickCount: stats.sourceClickCount,
    viewCount: stats.viewCount,
    createdAt: new Date(nowMs - index * 60 * 60 * 1000).toISOString()
  };
});

export function demoDetail(id: string): RecommendationDetail | null {
  const item = demoFeedItems.find((feedItem) => feedItem.id === id) ?? demoFeedItems[0];

  if (!item) {
    return null;
  }

  return {
    ...item,
    userReactionTypes: [],
    comments: [
      {
        id: "demo-comment-1",
        body: "이거 틀어놓고 보니까 생각보다 훨씬 잘 넘어가요.",
        spoilerLevel: "none",
        isHidden: false,
        createdAt: item.createdAt,
        user: { id: "demo:심심구조대", nickname: "심심구조대", canBlock: false }
      },
      {
        id: "demo-comment-2",
        body: "밥 먹을 때나 자기 전에 틀기 좋았음.",
        spoilerLevel: "none",
        isHidden: false,
        createdAt: item.createdAt,
        user: { id: "demo:도파민수집가", nickname: "도파민수집가", canBlock: false }
      }
    ]
  };
}
