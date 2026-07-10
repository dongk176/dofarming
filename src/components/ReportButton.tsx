"use client";

import { useState } from "react";
import { CheckCircle2, Flag, LoaderCircle, X } from "lucide-react";
import { CustomSelect } from "@/components/CustomSelect";
import { reportReasons } from "@/lib/constants";
import { cn } from "@/lib/utils";

type ReportTargetType = "recommendation" | "comment";
type PendingAction = "report" | "report-block" | null;

export function ReportButton({
  targetType,
  targetId,
  className,
  compact = false,
  blockedUserId,
  blockedNickname,
  onBlocked
}: {
  targetType: ReportTargetType;
  targetId: string;
  className?: string;
  compact?: boolean;
  blockedUserId?: string;
  blockedNickname?: string;
  onBlocked?: (blockedUserId: string, nickname: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(targetType === "comment" ? "abuse" : "spoiler");
  const [detail, setDetail] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [successTitle, setSuccessTitle] = useState("신고가 접수됐어요");
  const [successDescription, setSuccessDescription] = useState("운영팀이 내용을 확인할게요.");
  const canBlockWithReport = targetType === "comment" && Boolean(blockedUserId);
  const pending = pendingAction !== null;

  async function submitReport({ blockAfter = false }: { blockAfter?: boolean } = {}) {
    setPendingAction(blockAfter ? "report-block" : "report");
    setErrorMessage("");

    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        targetType,
        targetId,
        reason,
        detail: detail.trim() || undefined
      })
    });

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (response.ok) {
      if (blockAfter && blockedUserId) {
        const blockResponse = await fetch("/api/users/block", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ blockedUserId })
        });

        if (blockResponse.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (!blockResponse.ok) {
          setPendingAction(null);
          setErrorMessage("신고는 접수됐지만 차단에 실패했어요.");
          return;
        }

        onBlocked?.(blockedUserId, blockedNickname ?? "사용자");
      }

      setPendingAction(null);
      setOpen(false);
      setDetail("");
      setSuccessTitle(blockAfter && blockedUserId ? "신고가 접수되고 차단됐어요" : "신고가 접수됐어요");
      setSuccessDescription(blockAfter && blockedUserId ? `${blockedNickname ?? "사용자"} 님 댓글은 내 화면에서 숨겨져요.` : "운영팀이 내용을 확인할게요.");
      setSuccessOpen(true);
      return;
    }

    setPendingAction(null);
    setErrorMessage("신고 접수에 실패했어요.");
  }

  return (
    <>
      <button
        aria-label="신고"
        className={cn(
          "inline-flex items-center justify-center gap-2 border border-dopamine-pink/25 bg-dopamine-pink/10 font-semibold text-pink-100 transition hover:bg-dopamine-pink/15",
          compact ? "h-8 w-8 text-[12px]" : "h-10 px-3 text-[13px]",
          className
        )}
        onClick={() => setOpen(true)}
        title="신고"
        type="button"
      >
        <Flag size={compact ? 14 : 15} />
        {compact ? null : "신고"}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4 py-6"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-white/10 bg-[#11151d] p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-bold text-dopamine-pink">신고 확인</p>
                <h2 className="mt-1 text-[20px] font-black text-white">{targetType === "comment" ? "이 댓글을 신고할까요?" : "이 추천을 신고할까요?"}</h2>
              </div>
              <button
                aria-label="닫기"
                className="inline-flex size-8 shrink-0 items-center justify-center border border-white/10 bg-white/[0.04] text-zinc-300"
                onClick={() => setOpen(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-[13px] leading-5 text-zinc-400">
              신고 내용은 운영 검토에 사용됩니다. 허위 신고나 반복 신고는 이용 제한 대상이 될 수 있어요.
            </p>

            <div className="mt-4 space-y-3">
              <CustomSelect onChange={setReason} options={[...reportReasons]} value={reason} />
              <textarea
                className="min-h-24 w-full resize-none border border-white/10 bg-black/20 px-3 py-2 text-[13px] leading-5 text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-dopamine-pink/50"
                maxLength={500}
                onChange={(event) => setDetail(event.target.value)}
                placeholder="필요하면 신고 사유를 조금 더 적어주세요."
                value={detail}
              />
            </div>
            {errorMessage ? <p className="mt-3 text-[12px] text-dopamine-pink">{errorMessage}</p> : null}

            <div className={cn("mt-5 grid gap-2", canBlockWithReport ? "grid-cols-2" : "grid-cols-1")}>
              {canBlockWithReport ? (
                <button
                  className="inline-flex h-11 items-center justify-center gap-2 bg-dopamine-pink px-3 text-[13px] font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={pending}
                  onClick={() => submitReport({ blockAfter: true })}
                  type="button"
                >
                  {pendingAction === "report-block" ? <LoaderCircle className="animate-spin" size={15} /> : null}
                  신고하고 차단
                </button>
              ) : null}
              <button
                className={cn(
                  "inline-flex h-11 items-center justify-center gap-2 px-4 text-[13px] font-black disabled:cursor-not-allowed disabled:opacity-60",
                  canBlockWithReport
                    ? "border border-white/10 bg-white/[0.04] text-zinc-100"
                    : "bg-dopamine-pink text-white"
                )}
                disabled={pending}
                onClick={() => submitReport()}
                type="button"
              >
                {pendingAction === "report" ? <LoaderCircle className="animate-spin" size={15} /> : null}
                {canBlockWithReport ? "신고" : "신고 접수"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {successOpen ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 px-4 py-6"
          onClick={() => setSuccessOpen(false)}
          role="alertdialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm border border-dopamine-lime/25 bg-[#11151d] p-5 text-center shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="mx-auto flex size-12 items-center justify-center bg-dopamine-lime/15 text-dopamine-lime">
              <CheckCircle2 size={25} />
            </div>
            <h2 className="mt-4 text-[20px] font-black text-white">{successTitle}</h2>
            <p className="mt-2 text-[13px] leading-5 text-zinc-400">{successDescription}</p>
            <button
              className="mt-5 inline-flex h-11 w-full items-center justify-center bg-dopamine-lime px-4 text-[13px] font-black text-zinc-950"
              onClick={() => setSuccessOpen(false)}
              type="button"
            >
              확인
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
