"use client";

import { useMemo, useState } from "react";
import { ReportButton } from "@/components/ReportButton";
import { SpoilerBlock } from "@/components/SpoilerBlock";
import type { RecommendationDetail } from "@/lib/types";

type Comment = RecommendationDetail["comments"][number];

export function CommentList({ comments }: { comments: Comment[] }) {
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const blockedSet = useMemo(() => new Set(blockedUserIds), [blockedUserIds]);
  const visibleComments = comments.filter((comment) => !blockedSet.has(comment.user.id));

  function handleBlocked(blockedUserId: string, nickname: string) {
    setBlockedUserIds((current) => (current.includes(blockedUserId) ? current : [...current, blockedUserId]));
    setMessage(`${nickname} 님을 차단했어요.`);
  }

  if (comments.length === 0) {
    return <p className="text-[13px] text-zinc-400">아직 댓글이 없어요.</p>;
  }

  return (
    <div className="space-y-2">
      {message ? <p className="border border-dopamine-lime/20 bg-dopamine-lime/5 px-3 py-2 text-[12px] text-lime-100">{message}</p> : null}

      {visibleComments.length === 0 ? (
        <p className="text-[13px] text-zinc-400">차단한 사용자의 댓글을 숨겼어요.</p>
      ) : (
        <div className="divide-y divide-white/10">
          {visibleComments.map((comment) => (
            <div className="py-3" key={comment.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-zinc-200">{comment.user.nickname}</p>
                  <p className="mt-0.5 text-[12px] text-zinc-500">{new Date(comment.createdAt).toLocaleDateString("ko-KR")}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <ReportButton
                    blockedNickname={comment.user.canBlock ? comment.user.nickname : undefined}
                    blockedUserId={comment.user.canBlock ? comment.user.id : undefined}
                    compact
                    onBlocked={handleBlocked}
                    targetId={comment.id}
                    targetType="comment"
                  />
                </div>
              </div>
              <div className="mt-2">
                <SpoilerBlock contentType="comment" spoilerLevel={comment.spoilerLevel}>
                  <p className="text-[14px] leading-5 text-zinc-300">{comment.body}</p>
                </SpoilerBlock>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
