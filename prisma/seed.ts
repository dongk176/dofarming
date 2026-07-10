import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dummyRecommendations, getDummyStats, getDummyTags } from "../src/lib/dummy-recommendations";

config({ path: ".env.local" });
config();

const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction([
    prisma.report.deleteMany(),
    prisma.moderationAction.deleteMany(),
    prisma.save.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.reaction.deleteMany(),
    prisma.recommendationTag.deleteMany(),
    prisma.recommendation.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.userPreference.deleteMany(),
    prisma.user.deleteMany()
  ]);

  const recommender = await prisma.user.create({
    data: {
      username: "seed-recommender",
      nickname: "도파민 배달부",
      preferences: {
        create: {
          preferredPlatforms: ["유튜브", "넷플릭스", "디즈니플러스"],
          preferredSituations: ["밥 먹을 때", "자기 전", "주말에 몰아보기"],
          preferredDopamineTags: ["개웃김", "도파민 터짐", "몰입감"],
          onboardingCompleted: true
        }
      }
    }
  });

  const viewers = await Promise.all(
    Array.from({ length: 36 }, (_, index) =>
      prisma.user.create({
        data: {
          username: `seed-viewer-${index + 1}`,
          nickname: `심심구조대${index + 1}`
        }
      })
    )
  );

  for (const [itemIndex, item] of dummyRecommendations.entries()) {
    const tags = getDummyTags(item);
    const stats = getDummyStats(itemIndex);
    const recommendation = await prisma.recommendation.create({
      data: {
        userId: recommender.id,
        title: item.title,
        url: item.url,
        platform: item.platform,
        shortReason: item.shortReason,
        estimatedDuration: null,
        sourceClickCount: stats.sourceClickCount,
        viewCount: stats.viewCount,
        tags: {
          create: [
            ...tags.situationTags.map((tagValue) => ({ tagType: "situation" as const, tagValue })),
            ...tags.dopamineTags.map((tagValue) => ({ tagType: "dopamine" as const, tagValue }))
          ]
        }
      }
    });

    for (const [index, viewer] of viewers.entries()) {
      if (index < Math.ceil(stats.boredomEscapedCount / 6)) {
        await prisma.reaction.create({
          data: {
            userId: viewer.id,
            recommendationId: recommendation.id,
            type: "boredom_escaped"
          }
        });
      }

      if (index < Math.ceil(stats.dopamineHitCount / 6)) {
        await prisma.reaction.create({
          data: {
            userId: viewer.id,
            recommendationId: recommendation.id,
            type: "dopamine_hit"
          }
        });
      }

      if (index < Math.ceil(stats.saveCount / 4)) {
        await prisma.save.create({
          data: {
            userId: viewer.id,
            recommendationId: recommendation.id
          }
        });
      }
    }
  }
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
