"use client";

import { useState } from "react";
import { LoaderCircle, UserX, X } from "lucide-react";

export function BlockUserButton({
  blockedUserId,
  nickname,
  onBlocked
}: {
  blockedUserId: string;
  nickname: string;
  onBlocked?: (blockedUserId: string, nickname: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function blockUser() {
    setPending(true);
    setMessage("");

    const response = await fetch("/api/users/block", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ blockedUserId })
    });

    setPending(false);

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (response.ok) {
      setOpen(false);
      onBlocked?.(blockedUserId, nickname);
      return;
    }

    setMessage("차단에 실패했어요.");
  }

  return (
    <>
      <button
        aria-label={`${nickname} 차단`}
        className="inline-flex h-8 w-8 items-center justify-center border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
        onClick={() => setOpen(true)}
        title="차단"
        type="button"
      >
        <UserX size={14} />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 px-4 py-6" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm border border-white/10 bg-[#11151d] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-bold text-dopamine-lime">사용자 차단</p>
                <h2 className="mt-1 text-[20px] font-black text-white">{nickname} 님을 차단할까요?</h2>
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
              차단하면 이 사용자의 댓글이 내 화면에서 숨겨집니다. 운영 신고와 별개로 적용돼요.
            </p>
            {message ? <p className="mt-3 text-[12px] text-dopamine-pink">{message}</p> : null}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                className="inline-flex h-11 items-center justify-center border border-white/10 bg-white/[0.04] text-[13px] font-semibold text-zinc-100"
                onClick={() => setOpen(false)}
                type="button"
              >
                취소
              </button>
              <button
                className="inline-flex h-11 items-center justify-center gap-2 bg-dopamine-lime px-4 text-[13px] font-black text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={pending}
                onClick={blockUser}
                type="button"
              >
                {pending ? <LoaderCircle className="animate-spin" size={15} /> : null}
                차단하기
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
