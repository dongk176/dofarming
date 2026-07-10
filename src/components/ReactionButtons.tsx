"use client";

import { useEffect, useState } from "react";
import { Eye, Flame, Frown, PartyPopper } from "lucide-react";
import { ReportButton } from "@/components/ReportButton";
import type { ReactionType } from "@/lib/types";
import { cn } from "@/lib/utils";

type ReactionCounts = Record<ReactionType, number>;

const reactions: Array<{ type: ReactionType; label: string; icon: typeof PartyPopper }> = [
  { type: "boredom_escaped", label: "재밌었어요", icon: PartyPopper },
  { type: "dopamine_hit", label: "도파민 채워짐", icon: Flame },
  { type: "not_for_me", label: "별로였어요", icon: Frown },
  { type: "watched", label: "봤어요", icon: Eye }
];

function buildActiveMap(types: ReactionType[]) {
  return types.reduce<Partial<Record<ReactionType, boolean>>>((result, type) => {
    result[type] = true;
    return result;
  }, {});
}

export function ReactionButtons({
  recommendationId,
  initialCounts,
  initialActiveTypes = []
}: {
  recommendationId: string;
  initialCounts: ReactionCounts;
  initialActiveTypes?: ReactionType[];
}) {
  const [counts, setCounts] = useState(initialCounts);
  const [message, setMessage] = useState("");
  const [activeTypes, setActiveTypes] = useState<Partial<Record<ReactionType, boolean>>>(() => buildActiveMap(initialActiveTypes));
  const [pendingTypes, setPendingTypes] = useState<Partial<Record<ReactionType, boolean>>>({});

  useEffect(() => {
    setCounts(initialCounts);
    setActiveTypes(buildActiveMap(initialActiveTypes));
    setPendingTypes({});
    setMessage("");
  }, [initialActiveTypes, initialCounts, recommendationId]);

  async function sendReaction(type: ReactionType) {
    if (pendingTypes[type]) {
      return;
    }

    const active = Boolean(activeTypes[type]);
    setPendingTypes((current) => ({ ...current, [type]: true }));

    const response = await fetch(`/api/recommendations/${recommendationId}/reactions`, {
      method: active ? "DELETE" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type })
    });

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (response.ok) {
      const data = (await response.json().catch(() => null)) as { active?: boolean; changed?: boolean } | null;
      const nextActive = Boolean(data?.active);
      const changed = Boolean(data?.changed);

      setActiveTypes((current) => ({ ...current, [type]: nextActive }));

      if (changed) {
        setCounts((current) => ({
          ...current,
          [type]: Math.max(0, current[type] + (nextActive ? 1 : -1))
        }));
      }
    }

    setPendingTypes((current) => ({ ...current, [type]: false }));
    setMessage(response.ok ? (active ? "반응을 취소했어요." : "반응이 저장됐어요.") : "잠시 후 다시 시도해주세요.");
  }

  return (
    <section className="space-y-2">
      <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-4">
        {reactions.map((reaction) => {
          const Icon = reaction.icon;
          const active = Boolean(activeTypes[reaction.type]);
          return (
            <button
              aria-pressed={active}
              className={cn(
                "grid h-10 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border px-3 text-[13px] font-semibold transition",
                active
                  ? "border-dopamine-lime/45 bg-dopamine-lime/15 text-lime-100"
                  : "border-white/10 bg-white/[0.04] text-zinc-100 hover:bg-white/[0.08]"
              )}
              disabled={Boolean(pendingTypes[reaction.type])}
              key={reaction.type}
              onClick={() => sendReaction(reaction.type)}
              type="button"
            >
              <Icon size={16} />
              <span className="truncate text-left">{reaction.label}</span>
              <span className="font-mono text-[12px] text-dopamine-lime tabular-nums">{counts[reaction.type]}</span>
            </button>
          );
        })}
      </div>

      <ReportButton targetId={recommendationId} targetType="recommendation" />

      {message ? <p className="mt-2 text-[12px] text-zinc-400">{message}</p> : null}
    </section>
  );
}
