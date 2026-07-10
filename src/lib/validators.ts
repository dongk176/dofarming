import { z } from "zod";

export const spoilerLevelSchema = z.enum(["none", "mild", "strong"]);

export const createRecommendationSchema = z.object({
  title: z.string().min(1).max(80),
  url: z.string().url(),
  platform: z.string().min(1).max(40),
  shortReason: z.string().min(1).max(80),
  spoilerLevel: spoilerLevelSchema.default("none"),
  situationTags: z.array(z.string().min(1).max(40)).min(1).max(6),
  dopamineTags: z.array(z.string().min(1).max(40)).min(1).max(8)
});

export const reactionSchema = z.object({
  type: z.enum(["boredom_escaped", "dopamine_hit", "not_for_me", "watched"])
});

export const commentSchema = z.object({
  body: z.string().min(1).max(400),
  spoilerLevel: spoilerLevelSchema.default("none")
});

export const reportSchema = z.object({
  targetType: z.enum(["recommendation", "comment"]),
  targetId: z.string().min(1),
  reason: z.enum(["spoiler", "fake_recommendation", "ad", "abuse", "illegal_link", "etc"]),
  detail: z.string().max(500).optional()
});

export const blockUserSchema = z.object({
  blockedUserId: z.string().min(1)
});

export const preferencesSchema = z.object({
  preferredPlatforms: z.array(z.string()).max(12),
  preferredSituations: z.array(z.string()).max(16),
  preferredDopamineTags: z.array(z.string()).max(16),
  onboardingCompleted: z.boolean().default(true)
});
