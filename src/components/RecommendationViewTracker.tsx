"use client";

import { useEffect } from "react";

export function RecommendationViewTracker({ recommendationId }: { recommendationId: string }) {
  useEffect(() => {
    void fetch(`/api/recommendations/${recommendationId}/view`, {
      method: "POST",
      keepalive: true
    });
  }, [recommendationId]);

  return null;
}
