"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlatformLogo } from "@/components/PlatformLogo";
import { dopamineTags, platforms, situationTags } from "@/lib/constants";
import { validateRecommendationLink } from "@/lib/link-validation";
import { cn } from "@/lib/utils";

const spoilerOptions = [
  ["none", "스포 없음"],
  ["mild", "약한 스포 있음"],
  ["strong", "강한 스포 있음"]
] as const;

function ToggleChip({
  selected,
  children,
  onClick
}: {
  selected: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "h-9 border px-3 text-[12px] transition",
        selected ? "border-dopamine-lime/50 bg-dopamine-lime/15 text-lime-100" : "border-white/10 bg-white/[0.04] text-zinc-300"
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function CreateRecommendationForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState("유튜브");
  const [shortReason, setShortReason] = useState("");
  const [spoilerLevel, setSpoilerLevel] = useState("none");
  const [selectedSituations, setSelectedSituations] = useState<string[]>(["밥 먹을 때"]);
  const [selectedDopamineTags, setSelectedDopamineTags] = useState<string[]>(["도파민 터짐"]);
  const [message, setMessage] = useState("");
  const [linkOverlayMessage, setLinkOverlayMessage] = useState("");

  function toggle(value: string, list: string[], setter: (value: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const linkValidation = validateRecommendationLink(url, platform);

    if (!linkValidation.ok) {
      setLinkOverlayMessage(linkValidation.message);
      return;
    }

    const response = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title,
        url: linkValidation.normalizedUrl,
        platform,
        shortReason,
        spoilerLevel,
        situationTags: selectedSituations,
        dopamineTags: selectedDopamineTags
      })
    });

    if (response.status === 401) {
      router.push("/login");
      return;
    }

    if (!response.ok) {
      const error = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;

      if (error?.error === "INVALID_LINK") {
        setLinkOverlayMessage(error.message ?? "링크를 확인해주세요.");
        return;
      }

      setMessage("추천 등록에 실패했어요.");
      return;
    }

    const data = (await response.json()) as { id: string };
    router.push(`/recommendations/${data.id}`);
  }

  return (
    <>
      <form className="space-y-5" onSubmit={submit}>
        <section className="border border-white/10 bg-surface-raised p-4">
          <h2 className="text-[16px] font-bold text-white">뭐 추천할까요?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              className="h-11 border border-white/10 bg-black/20 px-3 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-dopamine-violet/60"
              maxLength={80}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="콘텐츠 제목"
              required
              value={title}
            />
            <input
              className="h-11 border border-white/10 bg-black/20 px-3 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-dopamine-violet/60"
              onChange={(event) => setUrl(event.target.value)}
              onInvalid={(event) => {
                event.preventDefault();
                setLinkOverlayMessage("링크를 확인해주세요.");
              }}
              placeholder="원본 링크"
              required
              type="url"
              value={url}
            />
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              {platforms.map((item) => (
                <button
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 border px-2.5 text-[12px] font-semibold transition",
                    platform === item ? "border-dopamine-lime/50 bg-dopamine-lime/15 text-lime-100" : "border-white/10 bg-white/[0.04] text-zinc-300"
                  )}
                  key={item}
                  onClick={() => setPlatform(item)}
                  type="button"
                >
                  <PlatformLogo platform={item} size={14} />
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="border border-white/10 bg-surface-raised p-4">
          <h2 className="text-[16px] font-bold text-white">언제 보면 좋아요?</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {situationTags.map((tag) => (
              <ToggleChip
                key={tag}
                onClick={() => toggle(tag, selectedSituations, setSelectedSituations)}
                selected={selectedSituations.includes(tag)}
              >
                {tag}
              </ToggleChip>
            ))}
          </div>
        </section>

        <section className="border border-white/10 bg-surface-raised p-4">
          <h2 className="text-[16px] font-bold text-white">어떤 느낌인가요?</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {dopamineTags.map((tag) => (
              <ToggleChip
                key={tag}
                onClick={() => toggle(tag, selectedDopamineTags, setSelectedDopamineTags)}
                selected={selectedDopamineTags.includes(tag)}
              >
                {tag}
              </ToggleChip>
            ))}
          </div>
        </section>

        <section className="border border-white/10 bg-surface-raised p-4">
          <h2 className="text-[16px] font-bold text-white">짧은 설명</h2>
          <input
            className="mt-3 h-11 w-full border border-white/10 bg-black/20 px-3 text-[14px] text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-dopamine-violet/60"
            maxLength={80}
            onChange={(event) => setShortReason(event.target.value)}
            placeholder="예: 밥 먹으면서 틀었다가 다음 편까지 보게 됨"
            required
            value={shortReason}
          />

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {spoilerOptions.map(([value, label]) => (
              <button
                className={cn(
                  "h-11 border text-[13px] font-semibold",
                  spoilerLevel === value ? "border-dopamine-pink/50 bg-dopamine-pink/15 text-pink-100" : "border-white/10 bg-white/[0.04] text-zinc-300"
                )}
                key={value}
                onClick={() => setSpoilerLevel(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          {spoilerLevel !== "none" ? <p className="mt-2 text-[12px] text-zinc-500">이 추천은 카드에서 제목과 설명이 스포 경고로 가려져 표시됩니다.</p> : null}
        </section>

        {message ? <p className="text-[13px] text-dopamine-pink">{message}</p> : null}
        <button className="h-12 w-full bg-dopamine-lime text-[14px] font-black text-zinc-950" type="submit">
          추천 올리기
        </button>
      </form>

      {linkOverlayMessage ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-sm border border-white/10 bg-[#11151d] p-5 shadow-2xl">
            <h2 className="text-[18px] font-black text-white">링크를 확인해주세요</h2>
            <p className="mt-3 text-[14px] leading-6 text-zinc-300">{linkOverlayMessage}</p>
            <p className="mt-2 text-[13px] leading-5 text-zinc-500">선택한 플랫폼의 공식 원본 링크만 등록할 수 있어요.</p>
            <button
              className="mt-5 h-11 w-full bg-dopamine-lime text-[13px] font-black text-zinc-950"
              onClick={() => setLinkOverlayMessage("")}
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
