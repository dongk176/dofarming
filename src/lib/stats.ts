import { getPrisma } from "@/lib/db";
import type { ReactionType, UserStats } from "@/lib/types";

const reactionLabels: Record<ReactionType, string> = {
  boredom_escaped: "재밌었어요",
  dopamine_hit: "도파민 채워짐",
  not_for_me: "별로였어요",
  watched: "봤어요"
};

export async function getUserStats(userId: string): Promise<UserStats> {
  const prisma = getPrisma();

  if (!prisma) {
    return {
      recommendationCount: 0,
      boredomEscapedCount: 0,
      saveCount: 0,
      commentCount: 0,
      weeklyEscapedCount: 0
    };
  }

  const recommendations = await prisma.recommendation.findMany({
    where: { userId },
    include: {
      reactions: { select: { type: true, createdAt: true } },
      anonymousReactions: { select: { type: true, createdAt: true } },
      _count: { select: { saves: true, comments: true } }
    }
  });

  const allReactions = recommendations.flatMap((recommendation) => [...recommendation.reactions, ...recommendation.anonymousReactions]);
  const boredomEscapedCount = allReactions.filter((reaction) => reaction.type === "boredom_escaped").length;
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  return {
    recommendationCount: recommendations.length,
    boredomEscapedCount,
    saveCount: recommendations.reduce((sum, recommendation) => sum + recommendation._count.saves, 0),
    commentCount: recommendations.reduce((sum, recommendation) => sum + recommendation._count.comments, 0),
    weeklyEscapedCount: allReactions.filter(
      (reaction) => reaction.type === "boredom_escaped" && reaction.createdAt >= weekAgo
    ).length
  };
}

export async function getReceivedEngagementAnalysis(userId: string) {
  const prisma = getPrisma();

  if (!prisma) {
    return {
      totals: {
        reactions: 0,
        comments: 0,
        saves: 0,
        byReaction: {
          boredom_escaped: 0,
          dopamine_hit: 0,
          not_for_me: 0,
          watched: 0
        } satisfies Record<ReactionType, number>
      },
      posts: [],
      events: []
    };
  }

  const recommendations = await prisma.recommendation.findMany({
    where: { userId, isHidden: false },
    orderBy: { createdAt: "desc" },
    include: {
      reactions: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          createdAt: true,
          user: { select: { nickname: true } }
        }
      },
      anonymousReactions: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          createdAt: true
        }
      },
      comments: {
        where: { isHidden: false },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          body: true,
          createdAt: true,
          user: { select: { nickname: true } }
        }
      },
      _count: { select: { saves: true } }
    }
  });

  const byReaction: Record<ReactionType, number> = {
    boredom_escaped: 0,
    dopamine_hit: 0,
    not_for_me: 0,
    watched: 0
  };

  const posts = recommendations.map((recommendation) => {
    const allPostReactions = [...recommendation.reactions, ...recommendation.anonymousReactions];
    const postReactions: Record<ReactionType, number> = {
      boredom_escaped: 0,
      dopamine_hit: 0,
      not_for_me: 0,
      watched: 0
    };

    allPostReactions.forEach((reaction) => {
      postReactions[reaction.type] += 1;
      byReaction[reaction.type] += 1;
    });

    return {
      id: recommendation.id,
      title: recommendation.title,
      platform: recommendation.platform,
      createdAt: recommendation.createdAt.toISOString(),
      reactions: postReactions,
      reactionCount: allPostReactions.length,
      commentCount: recommendation.comments.length,
      saveCount: recommendation._count.saves,
      latestComment: recommendation.comments[0]
        ? {
            id: recommendation.comments[0].id,
            body: recommendation.comments[0].body,
            nickname: recommendation.comments[0].user.nickname,
            createdAt: recommendation.comments[0].createdAt.toISOString()
          }
        : null
    };
  });

  const events = recommendations
    .flatMap((recommendation) => [
      ...recommendation.reactions.map((reaction) => ({
        id: reaction.id,
        kind: "reaction" as const,
        title: recommendation.title,
        recommendationId: recommendation.id,
        label: reactionLabels[reaction.type],
        nickname: reaction.user.nickname,
        createdAt: reaction.createdAt.toISOString()
      })),
      ...recommendation.anonymousReactions.map((reaction) => ({
        id: reaction.id,
        kind: "reaction" as const,
        title: recommendation.title,
        recommendationId: recommendation.id,
        label: reactionLabels[reaction.type],
        nickname: "익명 사용자",
        createdAt: reaction.createdAt.toISOString()
      })),
      ...recommendation.comments.map((comment) => ({
        id: comment.id,
        kind: "comment" as const,
        title: recommendation.title,
        recommendationId: recommendation.id,
        label: "댓글",
        body: comment.body,
        nickname: comment.user.nickname,
        createdAt: comment.createdAt.toISOString()
      }))
    ])
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 30);

  return {
    totals: {
      reactions: Object.values(byReaction).reduce((sum, count) => sum + count, 0),
      comments: posts.reduce((sum, post) => sum + post.commentCount, 0),
      saves: posts.reduce((sum, post) => sum + post.saveCount, 0),
      byReaction
    },
    posts: posts.sort((a, b) => b.reactionCount + b.commentCount - (a.reactionCount + a.commentCount)),
    events
  };
}
