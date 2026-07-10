"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

export function SaveButton({
  recommendationId,
  compact = false,
  initialSaved = false
}: {
  recommendationId: string;
  compact?: boolean;
  initialSaved?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setSaved(initialSaved);
  }, [initialSaved, recommendationId]);

  async function toggleSave() {
    setPending(true);

    const response = await fetch(`/api/recommendations/${recommendationId}/save`, {
      method: saved ? "DELETE" : "POST"
    });

    setPending(false);

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (response.ok) {
      setSaved((value) => !value);
    }
  }

  return (
    <button
      aria-label={saved ? "저장됨" : "저장"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-white/10 bg-white/[0.04] text-zinc-100 transition hover:bg-white/[0.08]",
        compact ? "h-10 w-11" : "h-11 w-12"
      )}
      disabled={pending}
      onClick={toggleSave}
      type="button"
    >
      <Bookmark size={compact ? 19 : 20} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
