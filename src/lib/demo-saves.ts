const maxDemoSavedIds = 100;

export function parseDemoSavedRecommendationIds(value?: string | null) {
  if (!value) {
    return [] as string[];
  }

  const seen = new Set<string>();

  return value
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .filter((id) => {
      if (seen.has(id)) {
        return false;
      }

      seen.add(id);
      return true;
    });
}

export function serializeDemoSavedRecommendationIds(ids: string[]) {
  return ids.slice(0, maxDemoSavedIds).join(",");
}

export function addDemoSavedRecommendationId(ids: string[], id: string) {
  return [id, ...ids.filter((savedId) => savedId !== id)].slice(0, maxDemoSavedIds);
}

export function removeDemoSavedRecommendationId(ids: string[], id: string) {
  return ids.filter((savedId) => savedId !== id);
}
