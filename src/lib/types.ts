export type SpoilerLevel = "none" | "mild" | "strong";
export type ReactionType = "boredom_escaped" | "dopamine_hit" | "not_for_me" | "watched";

export type FeedItem = {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string | null;
  platform: string;
  estimatedDuration: string | null;
  shortReason: string;
  spoilerLevel: SpoilerLevel;
  recommender: string;
  situationTags: string[];
  dopamineTags: string[];
  boredomEscapedCount: number;
  dopamineHitCount: number;
  notForMeCount: number;
  watchedCount: number;
  saveCount: number;
  isSaved: boolean;
  commentCount: number;
  sourceClickCount: number;
  viewCount: number;
  createdAt: string;
};

export type RecommendationDetail = FeedItem & {
  userReactionTypes: ReactionType[];
  comments: Array<{
    id: string;
    body: string;
    spoilerLevel: SpoilerLevel;
    isHidden: boolean;
    createdAt: string;
    user: {
      id: string;
      nickname: string;
      canBlock: boolean;
    };
  }>;
};

export type PublicUser = {
  id: string;
  nickname: string;
  profileImageUrl: string | null;
  onboardingCompleted: boolean;
  isBanned: boolean;
};

export type UserStats = {
  recommendationCount: number;
  boredomEscapedCount: number;
  saveCount: number;
  commentCount: number;
  weeklyEscapedCount: number;
};
