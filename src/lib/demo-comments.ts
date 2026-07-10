import type { SpoilerLevel } from "@/lib/types";

const maxDemoComments = 50;

export type DemoComment = {
  id: string;
  recommendationId: string;
  body: string;
  spoilerLevel: SpoilerLevel;
  createdAt: string;
  nickname: string;
};

function isSpoilerLevel(value: unknown): value is SpoilerLevel {
  return value === "none" || value === "mild" || value === "strong";
}

export function parseDemoComments(value?: string | null) {
  if (!value) {
    return [] as DemoComment[];
  }

  try {
    const decoded = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as unknown;

    if (!Array.isArray(decoded)) {
      return [];
    }

    return decoded.filter((comment): comment is DemoComment => {
      if (!comment || typeof comment !== "object") {
        return false;
      }

      const record = comment as Record<string, unknown>;
      return (
        typeof record.id === "string" &&
        typeof record.recommendationId === "string" &&
        typeof record.body === "string" &&
        isSpoilerLevel(record.spoilerLevel) &&
        typeof record.createdAt === "string" &&
        typeof record.nickname === "string"
      );
    });
  } catch {
    return [];
  }
}

export function serializeDemoComments(comments: DemoComment[]) {
  return Buffer.from(JSON.stringify(comments.slice(0, maxDemoComments))).toString("base64url");
}

export function addDemoComment(comments: DemoComment[], comment: DemoComment) {
  return [comment, ...comments].slice(0, maxDemoComments);
}

export function getDemoCommentsForRecommendation(comments: DemoComment[], recommendationId: string) {
  return comments.filter((comment) => comment.recommendationId === recommendationId);
}
