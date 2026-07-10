"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function RecommendationCardSpoilerText({
  recommendationId,
  title,
  shortReason,
  notice,
  singleLineText
}: {
  recommendationId: string;
  title: string;
  shortReason: string;
  notice: string;
  singleLineText: boolean;
}) {
  const [open, setOpen] = useState(false);

  if (open) {
    return (
      <>
        <div>
          <Link
            href={`/recommendations/${recommendationId}`}
            className={cn("block min-w-0 text-[17px] font-bold leading-snug text-white hover:text-dopamine-lime", singleLineText && "truncate")}
          >
            {title}
          </Link>
        </div>

        <p className={cn("mt-1 text-[14px] leading-5 text-[#9c9c9c]", singleLineText && "truncate")}>{shortReason}</p>
      </>
    );
  }

  return (
    <div className="border border-dopamine-pink/25 bg-dopamine-pink/10 px-4 py-3">
      <div className="flex items-center gap-3">
        <ShieldAlert className="shrink-0 text-dopamine-pink" size={18} />
        <p className="min-w-0 flex-1 truncate text-[14px] font-semibold text-pink-100">{notice}</p>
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
