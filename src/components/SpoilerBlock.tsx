"use client";

import { useState } from "react";
import { Eye, ShieldAlert } from "lucide-react";
import type { SpoilerLevel } from "@/lib/types";

export function SpoilerBlock({
  spoilerLevel,
  children,
  contentType = "comment"
}: {
  spoilerLevel: SpoilerLevel;
  children: React.ReactNode;
  contentType?: "recommendation" | "comment";
}) {
  const [open, setOpen] = useState(spoilerLevel === "none");

  if (open) {
    return <>{children}</>;
  }

  return (
    <div className="border border-dopamine-pink/25 bg-dopamine-pink/10 px-4 py-3">
      <div className="flex items-center gap-3">
        <ShieldAlert className="shrink-0 text-dopamine-pink" size={18} />
        <p className="min-w-0 flex-1 truncate text-[14px] font-semibold text-pink-100">
          {contentType === "recommendation"
            ? spoilerLevel === "strong"
              ? "강한 스포가 있는 추천이에요"
              : "약한 스포가 있는 추천이에요"
            : spoilerLevel === "strong"
              ? "강한 스포 댓글이 접혀 있어요"
              : "약한 스포 댓글이 접혀 있어요"}
        </p>
        <button
          className="inline-flex h-8 shrink-0 items-center gap-2 bg-white px-3 text-[13px] font-bold text-zinc-950"
          onClick={() => setOpen(true)}
          type="button"
        >
          <Eye size={15} />
          스포 보기
        </button>
      </div>
    </div>
  );
}
