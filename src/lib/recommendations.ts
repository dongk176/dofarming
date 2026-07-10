import { cookies } from "next/headers";
import { demoDetail, demoFeedItems } from "@/lib/demo-data";
import { getPrisma } from "@/lib/db";
import { ANONYMOUS_REACTION_COOKIE, DEMO_COMMENTS_COOKIE, DEMO_SAVES_COOKIE } from "@/lib/constants";
import { getDemoCommentsForRecommendation, parseDemoComments } from "@/lib/demo-comments";
import { parseDemoSavedRecommendationIds } from "@/lib/demo-saves";
import { getCurrentUser } from "@/lib/session";
import { getThumbnailUrl } from "@/lib/thumbnails";
import type { FeedItem, ReactionType, RecommendationDetail, SpoilerLevel } from "@/lib/types";

type RecommendationRecord = {
  id: string;
  title: string;
  url: string;
  platform: string;
  estimatedDuration: string | null;
  shortReason: string;
  spoilerLevel: SpoilerLevel;
  createdAt: Date;
  sourceClickCount: number;
  viewCount: number;
  user: { nickname: string };
  tags: Array<{ tagType: "situation" | "dopamine"; tagValue: string }>;
  reactions: Array<{ type: string }>;
  anonymousReactions: Array<{ type: string }>;
  _count: {
    saves: number;
    comments: number;
  };
};

function countReaction(record: RecommendationRecord, type: string) {
  return (
    record.reactions.filter((reaction) => reaction.type === type).length +
    record.anonymousReactions.filter((reaction) => reaction.type === type).length
  );
}

function mapRecommendation(record: RecommendationRecord): FeedItem {
  return {
    id: record.id,
    title: record.title,
    url: record.url,
    thumbnailUrl: getThumbnailUrl(record.url),
    platform: record.platform,
    estimatedDuration: record.estimatedDuration,
    shortReason: record.shortReason,
    spoilerLevel: record.spoilerLevel,
    recommender: record.user.nickname,
    situationTags: record.tags.filter((tag) => tag.tagType === "situation").map((tag) => tag.tagValue),
    dopamineTags: record.tags.filter((tag) => tag.tagType === "dopamine").map((tag) => tag.tagValue),
    boredomEscapedCount: countReaction(record, "boredom_escaped"),
    dopamineHitCount: countReaction(record, "dopamine_hit"),
    notForMeCount: countReaction(record, "not_for_me"),
    watchedCount: countReaction(record, "watched"),
    saveCount: record._count.saves,
    isSaved: false,
    commentCount: record._count.comments,
    sourceClickCount: record.sourceClickCount,
    viewCount: record.viewCount,
    createdAt: record.createdAt.toISOString()
  };
}

export function getPopularScore(item: FeedItem) {
  const ageHours = Math.max(0, (Date.now() - Date.parse(item.createdAt)) / (1000 * 60 * 60));
  const baseScore =
    item.sourceClickCount * 4 +
    item.saveCount * 3 +
    item.boredomEscapedCount * 2 +
    item.dopamineHitCount * 2 +
    item.commentCount +
    item.watchedCount * 0.5 +
    Math.log1p(item.viewCount) * 0.5 -
    item.notForMeCount * 2;

  return baseScore / Math.pow((ageHours + 6) / 24, 0.8);
}

function compareLatest(a: FeedItem, b: FeedItem) {
  return Date.parse(b.createdAt) - Date.parse(a.createdAt);
}

function sortFeed(items: FeedItem[], sort: string) {
  const sorted = [...items];

  if (sort === "saved") {
    return sorted.sort((a, b) => b.saveCount - a.saveCount || compareLatest(a, b));
  }

  if (sort === "popular") {
    return sorted.sort((a, b) => getPopularScore(b) - getPopularScore(a) || b.sourceClickCount - a.sourceClickCount || compareLatest(a, b));
  }

  return sorted.sort(compareLatest);
}

function applyDemoCommentCounts(items: FeedItem[], comments: ReturnType<typeof parseDemoComments>) {
  return items.map((item) => ({
    ...item,
    commentCount: item.commentCount + getDemoCommentsForRecommendation(comments, item.id).length
  }));
}

function applySavedState(items: FeedItem[], savedIds: string[], options?: { incrementSaveCount?: boolean }) {
  const savedSet = new Set(savedIds);

  return items.map((item) => ({
    ...item,
    isSaved: savedSet.has(item.id),
    saveCount: item.saveCount + (options?.incrementSaveCount && savedSet.has(item.id) && !item.isSaved ? 1 : 0)
  }));
}

export async function getFeedItems(params?: {
  sort?: string;
  tag?: string;
  platform?: string;
  limit?: number;
  offset?: number;
}) {
  const prisma = getPrisma();
  const sort = params?.sort ?? "latest";
  const limit = params?.limit ?? 30;
  const offset = params?.offset ?? 0;

  if (!prisma) {
    const cookieStore = await cookies();
    const demoComments = parseDemoComments(cookieStore.get(DEMO_COMMENTS_COOKIE)?.value);
    const savedIds = parseDemoSavedRecommendationIds(cookieStore.get(DEMO_SAVES_COOKIE)?.value);
    const filtered = applySavedState(applyDemoCommentCounts(demoFeedItems, demoComments), savedIds, { incrementSaveCount: true }).filter((item) => {
      const matchesTag = params?.tag ? [...item.situationTags, ...item.dopamineTags].includes(params.tag) : true;
      const matchesPlatform = params?.platform ? item.platform === params.platform : true;
      return matchesTag && matchesPlatform;
    });

    return sortFeed(filtered, sort).slice(offset, offset + limit);
  }

  const recommendations = await prisma.recommendation.findMany({
    where: {
      isHidden: false,
      ...(params?.platform
        ? {
            platform: params.platform
          }
        : {}),
      ...(params?.tag
        ? {
            tags: {
              some: {
                tagValue: params.tag
              }
            }
          }
        : {})
    },
    include: {
      user: {
        select: {
          nickname: true
        }
      },
      tags: {
        select: {
          tagType: true,
          tagValue: true
        }
      },
      reactions: {
        select: {
          type: true
        }
      },
      anonymousReactions: {
        select: {
          type: true
        }
      },
      _count: {
        select: {
          saves: true,
          comments: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  const items = recommendations.map(mapRecommendation);
  const user = await getCurrentUser();

  if (!user) {
    return sortFeed(items, sort).slice(offset, offset + limit);
  }

  const saves = await prisma.save.findMany({
    where: {
      userId: user.id,
      recommendationId: {
        in: items.map((item) => item.id)
      }
    },
    select: {
      recommendationId: true
    }
  });

  return sortFeed(
    applySavedState(
      items,
      saves.map((save) => save.recommendationId)
    ),
    sort
  ).slice(offset, offset + limit);
}

export async function getRecommendationDetail(id: string): Promise<RecommendationDetail | null> {
  const prisma = getPrisma();

  if (!prisma) {
    const detail = demoDetail(id);

    if (!detail) {
      return null;
    }

    const cookieStore = await cookies();
    const savedIds = parseDemoSavedRecommendationIds(cookieStore.get(DEMO_SAVES_COOKIE)?.value);
    const comments = getDemoCommentsForRecommendation(parseDemoComments(cookieStore.get(DEMO_COMMENTS_COOKIE)?.value), id).map((comment) => ({
      id: comment.id,
      body: comment.body,
      spoilerLevel: comment.spoilerLevel,
      isHidden: false,
      createdAt: comment.createdAt,
      user: {
        id: `demo:${comment.nickname}`,
        nickname: comment.nickname,
        canBlock: false
      }
    }));

    return {
      ...detail,
      isSaved: savedIds.includes(id),
      saveCount: detail.saveCount + (savedIds.includes(id) && !detail.isSaved ? 1 : 0),
      commentCount: detail.commentCount + comments.length,
      userReactionTypes: [],
      comments: [
        ...comments,
        ...detail.comments.map((comment) => ({
          ...comment,
          user: {
            id: `demo:${comment.user.nickname}`,
            nickname: comment.user.nickname,
            canBlock: false
          }
        }))
      ]
    };
  }

  const user = await getCurrentUser();
  const blockedUserIds = user
    ? (
        await prisma.userBlock.findMany({
          where: {
            blockerUserId: user.id
          },
          select: {
            blockedUserId: true
          }
        })
      ).map((block) => block.blockedUserId)
    : [];

  const recommendation = await prisma.recommendation.findFirst({
    where: {
      id,
      isHidden: false
    },
    include: {
      user: {
        select: {
          id: true,
          nickname: true
        }
      },
      tags: {
        select: {
          tagType: true,
          tagValue: true
        }
      },
      reactions: {
        select: {
          type: true
        }
      },
      anonymousReactions: {
        select: {
          type: true
        }
      },
      comments: {
        where: {
          isHidden: false,
          ...(blockedUserIds.length > 0
            ? {
                userId: {
                  notIn: blockedUserIds
                }
              }
            : {})
        },
        orderBy: {
          createdAt: "desc"
        },
        include: {
          user: {
            select: {
              id: true,
              nickname: true
            }
          }
        }
      },
      _count: {
        select: {
          saves: true,
          comments: true
        }
      }
    }
  });

  if (!recommendation) {
    return null;
  }

  const item = mapRecommendation(recommendation);
  const saved = user
    ? await prisma.save.findUnique({
        where: {
          userId_recommendationId: {
            userId: user.id,
            recommendationId: id
          }
        },
        select: {
          id: true
        }
      })
    : null;
  const userReactions = user
    ? await prisma.reaction.findMany({
        where: {
          userId: user.id,
          recommendationId: id
        },
        select: {
          type: true
        }
      })
    : [];
  const anonymousReactionId = !user ? (await cookies()).get(ANONYMOUS_REACTION_COOKIE)?.value : null;
  const anonymousUserReactions = anonymousReactionId
    ? await prisma.anonymousReaction.findMany({
        where: {
          anonymousId: anonymousReactionId,
          recommendationId: id
        },
        select: {
          type: true
        }
      })
    : [];

  return {
    ...item,
    isSaved: Boolean(saved),
    userReactionTypes: [...userReactions, ...anonymousUserReactions].map((reaction) => reaction.type as ReactionType),
    comments: recommendation.comments.map((comment) => ({
      id: comment.id,
      body: comment.body,
      spoilerLevel: comment.spoilerLevel,
      isHidden: comment.isHidden,
      createdAt: comment.createdAt.toISOString(),
      user: {
        id: comment.user.id,
        nickname: comment.user.nickname,
        canBlock: Boolean(user && comment.user.id !== user.id)
      }
    }))
  };
}

export async function getSavedItems(userId: string) {
  const prisma = getPrisma();

  if (!prisma) {
    const cookieStore = await cookies();
    const savedIds = parseDemoSavedRecommendationIds(cookieStore.get(DEMO_SAVES_COOKIE)?.value);
    const demoItems = applySavedState(applyDemoCommentCounts(demoFeedItems, parseDemoComments(cookieStore.get(DEMO_COMMENTS_COOKIE)?.value)), savedIds, {
      incrementSaveCount: true
    });

    return savedIds
      .map((id) => demoItems.find((item) => item.id === id))
      .filter((item): item is FeedItem => Boolean(item));
  }

  const saves = await prisma.save.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      recommendation: {
        include: {
          user: { select: { nickname: true } },
          tags: { select: { tagType: true, tagValue: true } },
          reactions: { select: { type: true } },
          anonymousReactions: { select: { type: true } },
          _count: { select: { saves: true, comments: true } }
        }
      }
    }
  });

  return saves.map((save) => ({
    ...mapRecommendation(save.recommendation),
    isSaved: true
  }));
}

export async function getUserRecommendationItems(userId: string) {
  const prisma = getPrisma();

  if (!prisma) {
    return [];
  }

  const recommendations = await prisma.recommendation.findMany({
    where: {
      userId,
      isHidden: false
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { nickname: true } },
      tags: { select: { tagType: true, tagValue: true } },
      reactions: { select: { type: true } },
      anonymousReactions: { select: { type: true } },
      _count: { select: { saves: true, comments: true } }
    }
  });

  const items = recommendations.map(mapRecommendation);
  const savedIds = new Set(
    (
      await prisma.save.findMany({
        where: {
          userId,
          recommendationId: { in: items.map((item) => item.id) }
        },
        select: { recommendationId: true }
      })
    ).map((save) => save.recommendationId)
  );

  return items.map((item) => ({
    ...item,
    isSaved: savedIds.has(item.id)
  }));
}
