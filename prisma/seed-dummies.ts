import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dummyRecommendations, getDummyStats, getDummyTags } from "../src/lib/dummy-recommendations";

config({ path: ".env.local" });
config();

const prisma = new PrismaClient();
const recommenderUsername = "seed-recommender";
const viewerCount = 36;

async function main() {
  const recommender = await prisma.user.upsert({
    where: { username: recommenderUsername },
    update: { nickname: "도파민 배달부" },
    create: {
      username: recommenderUsername,
      nickname: "도파민 배달부"
    }
  });

  await prisma.userPreference.upsert({
    where: { userId: recommender.id },
    update: {
      preferredPlatforms: ["유튜브", "넷플릭스", "디즈니플러스"],
      preferredSituations: ["밥 먹을 때", "자기 전", "주말에 몰아보기"],
      preferredDopamineTags: ["개웃김", "도파민 터짐", "몰입감"],
      onboardingCompleted: true
    },
    create: {
      userId: recommender.id,
      preferredPlatforms: ["유튜브", "넷플릭스", "디즈니플러스"],
      preferredSituations: ["밥 먹을 때", "자기 전", "주말에 몰아보기"],
      preferredDopamineTags: ["개웃김", "도파민 터짐", "몰입감"],
      onboardingCompleted: true
    }
  });

  await prisma.user.createMany({
    data: Array.from({ length: viewerCount }, (_, index) => ({
      username: `seed-viewer-${index + 1}`,
      nickname: `심심구조대${index + 1}`
    })),
    skipDuplicates: true
  });

  const viewers = await prisma.user.findMany({
    where: {
      username: {
        in: Array.from({ length: viewerCount }, (_, index) => `seed-viewer-${index + 1}`)
      }
    },
    orderBy: {
      username: "asc"
    }
  });
  const viewerByUsername = new Map(viewers.map((viewer) => [viewer.username, viewer]));
  const urls = dummyRecommendations.map((item) => item.url);
  const existingRecommendations = await prisma.recommendation.findMany({
    where: {
      userId: recommender.id,
      url: {
        in: urls
      }
    }
  });
  const existingByUrl = new Map(existingRecommendations.map((recommendation) => [recommendation.url, recommendation]));
  const missingRecommendations = dummyRecommendations.filter((item) => !existingByUrl.has(item.url));

  if (missingRecommendations.length > 0) {
    await prisma.recommendation.createMany({
      data: missingRecommendations.map((item, itemIndex) => {
        const originalIndex = dummyRecommendations.findIndex((recommendation) => recommendation.url === item.url);
        const stats = getDummyStats(originalIndex === -1 ? itemIndex : originalIndex);

        return {
          userId: recommender.id,
          title: item.title,
          url: item.url,
          platform: item.platform,
          shortReason: item.shortReason,
          estimatedDuration: null,
          sourceClickCount: stats.sourceClickCount,
          viewCount: stats.viewCount
        };
      })
    });
  }

  const recommendations = await prisma.recommendation.findMany({
    where: {
      userId: recommender.id,
      url: {
        in: urls
      }
    }
  });
  const recommendationByUrl = new Map(recommendations.map((recommendation) => [recommendation.url, recommendation]));

  await Promise.all(
    dummyRecommendations.map((item, itemIndex) => {
      const recommendation = recommendationByUrl.get(item.url);

      if (!recommendation) {
        return Promise.resolve();
      }

      const stats = getDummyStats(itemIndex);

      return prisma.recommendation.update({
        where: { id: recommendation.id },
        data: {
          title: item.title,
          platform: item.platform,
          shortReason: item.shortReason,
          estimatedDuration: null,
          sourceClickCount: stats.sourceClickCount,
          viewCount: stats.viewCount
        }
      });
    })
  );

  const tags = [];
  const reactions = [];
  const saves = [];
  const comments = [];

  for (const [itemIndex, item] of dummyRecommendations.entries()) {
    const recommendation = recommendationByUrl.get(item.url);

    if (!recommendation) {
      continue;
    }

    const itemTags = getDummyTags(item);
    const stats = getDummyStats(itemIndex);

    for (const tagValue of itemTags.situationTags) {
      tags.push({ recommendationId: recommendation.id, tagType: "situation" as const, tagValue });
    }

    for (const tagValue of itemTags.dopamineTags) {
      tags.push({ recommendationId: recommendation.id, tagType: "dopamine" as const, tagValue });
    }

    for (let index = 0; index < viewerCount; index += 1) {
      const viewer = viewerByUsername.get(`seed-viewer-${index + 1}`);

      if (!viewer) {
        continue;
      }

      if (index < Math.ceil(stats.boredomEscapedCount / 6)) {
        reactions.push({
          userId: viewer.id,
          recommendationId: recommendation.id,
          type: "boredom_escaped" as const
        });
      }

      if (index < Math.ceil(stats.dopamineHitCount / 6)) {
        reactions.push({
          userId: viewer.id,
          recommendationId: recommendation.id,
          type: "dopamine_hit" as const
        });
      }

      if (index < Math.ceil(stats.saveCount / 4)) {
        saves.push({
          userId: viewer.id,
          recommendationId: recommendation.id
        });
      }

      if (index < stats.commentCount) {
        comments.push({
          userId: viewer.id,
          recommendationId: recommendation.id,
          body: index % 2 === 0 ? "이거 틀어놓고 보니까 생각보다 훨씬 잘 넘어가요." : "밥 먹을 때나 자기 전에 틀기 좋았음.",
          spoilerLevel: "none" as const
        });
      }
    }
  }

  if (tags.length > 0) {
    await prisma.recommendationTag.createMany({ data: tags, skipDuplicates: true });
  }

  if (reactions.length > 0) {
    await prisma.reaction.createMany({ data: reactions, skipDuplicates: true });
  }

  if (saves.length > 0) {
    await prisma.save.createMany({ data: saves, skipDuplicates: true });
  }

  if (comments.length > 0) {
    const existingComments = await prisma.comment.findMany({
      where: {
        OR: comments.map((comment) => ({
          userId: comment.userId,
          recommendationId: comment.recommendationId,
          body: comment.body
        }))
      },
      select: {
        userId: true,
        recommendationId: true,
        body: true
      }
    });
    const existingCommentKeys = new Set(existingComments.map((comment) => `${comment.userId}:${comment.recommendationId}:${comment.body}`));
    const newComments = comments.filter((comment) => !existingCommentKeys.has(`${comment.userId}:${comment.recommendationId}:${comment.body}`));

    if (newComments.length > 0) {
      await prisma.comment.createMany({ data: newComments });
    }
  }

  const counts = {
    users: await prisma.user.count(),
    recommendations: await prisma.recommendation.count(),
    tags: await prisma.recommendationTag.count(),
    reactions: await prisma.reaction.count(),
    saves: await prisma.save.count(),
    comments: await prisma.comment.count()
  };

  console.log(JSON.stringify(counts, null, 2));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
