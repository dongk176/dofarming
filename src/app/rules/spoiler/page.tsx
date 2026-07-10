export default function SpoilerRulesPage() {
  const rules = [
    "스포 없는 추천은 자유롭게 작성 가능",
    "스포가 있으면 반드시 스포 표시",
    "스포 표시 없이 올린 글은 신고 가능",
    "반복 위반 시 영구정지 대상",
    "악의적인 스포는 즉시 영구정지 대상"
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="border border-dopamine-pink/20 bg-dopamine-pink/10 p-5">
        <p className="text-[13px] font-bold text-dopamine-lime">스포일러 정책</p>
        <h1 className="mt-2 text-[26px] font-black text-white sm:text-[34px]">스포일러는 바로 퇴장입니다.</h1>
        <p className="mt-3 text-[14px] leading-6 text-pink-100/80">도파밍은 아직 안 본 사람을 위한 추천 공간이에요.</p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {rules.map((rule) => (
          <div className="border border-white/10 bg-surface-raised p-4 text-[14px] text-zinc-200" key={rule}>
            {rule}
          </div>
        ))}
      </section>
    </div>
  );
}
