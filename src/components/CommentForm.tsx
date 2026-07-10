"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CustomSelect } from "@/components/CustomSelect";

const spoilerOptions = [
  { value: "none", label: "스포 없음" },
  { value: "mild", label: "약한 스포 있음" },
  { value: "strong", label: "강한 스포 있음" }
];

export function CommentForm({ recommendationId }: { recommendationId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [spoilerLevel, setSpoilerLevel] = useState("none");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const response = await fetch(`/api/recommendations/${recommendationId}/comments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body, spoilerLevel })
    });

    if (response.status === 401) {
      window.location.href = "/login";
      return;
    }

    if (response.ok) {
      setBody("");
      setMessage("댓글이 등록됐어요.");
      router.refresh();
    } else {
      setMessage("등록에 실패했어요.");
    }
  }

  return (
    <form className="space-y-2" onSubmit={submit}>
      <label className="text-[13px] font-semibold text-zinc-100" htmlFor="comment-body">
        댓글
      </label>
      <textarea
        className="min-h-24 w-full resize-none border border-white/10 bg-black/20 px-3 py-2 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-dopamine-violet/60"
        id="comment-body"
        maxLength={400}
        onChange={(event) => setBody(event.target.value)}
        placeholder="스포가 있다면 표시해주세요."
        value={body}
      />
      <div className="flex flex-col gap-x-2 gap-y-1.5 sm:flex-row">
        <CustomSelect className="w-full sm:w-44" direction="up" onChange={setSpoilerLevel} options={spoilerOptions} value={spoilerLevel} />
        <button className="h-10 bg-white px-4 text-[13px] font-bold text-zinc-950" type="submit">
          댓글 올리기
        </button>
      </div>
      {message ? <p className="mt-2 text-[12px] text-zinc-400">{message}</p> : null}
    </form>
  );
}
