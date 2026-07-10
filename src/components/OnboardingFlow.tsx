"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlatformLogo } from "@/components/PlatformLogo";
import { dopamineTags, platforms, situationTags } from "@/lib/constants";
import { cn } from "@/lib/utils";

const steps = [
  {
    title: "지금 뭐 보면 좋을지 고민하지 마세요",
    body: "도파밍은 심심한 순간에 사람들이 직접 추천한 볼거리를 보여주는 앱이에요."
  },
  {
    title: "주로 뭐 보나요?",
    options: ["유튜브", "넷플릭스", "티빙", "쿠팡플레이", "디즈니플러스", "웨이브"]
  },
  {
    title: "언제 볼 거리가 필요해요?",
    options: ["밥 먹을 때", "자기 전", "출퇴근", "연인과 함께", "주말에 몰아보기", "잠깐 시간 뜰 때"]
  },
  {
    title: "어떤 도파민이 필요해요?",
    options: ["개웃김", "시간순삭", "몰입감", "뇌 빼고 보기", "힐링됨", "눈물 콧물 쏟아짐", "숨겨진 띵작", "도파민 터짐"]
  },
  {
    title: "스포일러는 바로 퇴장입니다",
    body: "도파밍은 아직 안 본 사람을 위한 추천 공간이에요. 스포일러가 포함된 댓글은 반드시 표시해야 합니다."
  }
];

function OptionButton({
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
        "inline-flex h-10 items-center justify-center gap-2 border px-3 text-[13px]",
        selected ? "border-dopamine-lime/50 bg-dopamine-lime/15 text-lime-100" : "border-white/10 bg-white/[0.04] text-zinc-300"
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [preferredPlatforms, setPreferredPlatforms] = useState<string[]>(["유튜브"]);
  const [preferredSituations, setPreferredSituations] = useState<string[]>(["밥 먹을 때"]);
  const [preferredDopamineTags, setPreferredDopamineTags] = useState<string[]>(["도파민 터짐"]);
  const [message, setMessage] = useState("");

  const current = steps[step]!;

  function toggle(value: string, list: string[], setter: (value: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  async function complete() {
    const response = await fetch("/api/me/preferences", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        preferredPlatforms,
        preferredSituations,
        preferredDopamineTags,
        onboardingCompleted: true
      })
    });

    if (response.status === 401) {
      router.push("/login");
      return;
    }

    if (!response.ok) {
      setMessage("저장에 실패했어요.");
      return;
    }

    router.push("/feed");
  }

  return (
    <div className="mx-auto max-w-2xl border border-white/10 bg-surface-raised p-5">
      <p className="text-[12px] font-semibold text-dopamine-lime">온보딩 {step + 1}/5</p>
      <h1 className="mt-2 text-[24px] font-black leading-tight text-white sm:text-[30px]">{current.title}</h1>
      {current.body ? <p className="mt-3 text-[14px] leading-6 text-zinc-400">{current.body}</p> : null}

      {step === 1 ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {platforms.slice(0, 12).map((option) => (
            <OptionButton
              key={option}
              onClick={() => toggle(option, preferredPlatforms, setPreferredPlatforms)}
              selected={preferredPlatforms.includes(option)}
            >
              <PlatformLogo platform={option} size={15} />
              {option}
            </OptionButton>
          ))}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {situationTags.slice(0, 10).map((option) => (
            <OptionButton
              key={option}
              onClick={() => toggle(option, preferredSituations, setPreferredSituations)}
              selected={preferredSituations.includes(option)}
            >
              {option}
            </OptionButton>
          ))}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {dopamineTags.slice(0, 12).map((option) => (
            <OptionButton
              key={option}
              onClick={() => toggle(option, preferredDopamineTags, setPreferredDopamineTags)}
              selected={preferredDopamineTags.includes(option)}
            >
              {option}
            </OptionButton>
          ))}
        </div>
      ) : null}

      {step === 4 ? (
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {["스포 없는 추천은 자유롭게 작성", "스포가 있으면 반드시 스포 표시", "스포 숨김 없이 올리면 제재", "반복 위반 시 영구정지"].map((rule) => (
            <div className="border border-white/10 bg-black/20 p-3 text-[13px] text-zinc-200" key={rule}>
              {rule}
            </div>
          ))}
        </div>
      ) : null}

      {message ? <p className="mt-4 text-[13px] text-dopamine-pink">{message}</p> : null}

      <div className="mt-6 flex gap-2">
        {step > 0 ? (
          <button className="h-11 border border-white/10 px-4 text-[13px] text-zinc-200" onClick={() => setStep(step - 1)} type="button">
            이전
          </button>
        ) : null}
        <button
          className="h-11 flex-1 bg-white px-4 text-[13px] font-black text-zinc-950"
          onClick={() => (step === 4 ? complete() : setStep(step + 1))}
          type="button"
        >
          {step === 0 ? "시작하기" : step === 4 ? "동의하고 시작하기" : "다음"}
        </button>
      </div>
    </div>
  );
}
