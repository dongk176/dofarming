import Link from "next/link";
import { Bookmark, ChevronRight, Flame, Heart, Search, SmilePlus, Zap } from "lucide-react";
import { PlatformLogo } from "@/components/PlatformLogo";

const featureCards = [
  {
    title: "콘텐츠 탐색",
    body: "취향, 상황, 기분에 딱 맞는 콘텐츠를 빠르게 찾아드려요.",
    icon: Search
  },
  {
    title: "도파민 맞춤 추천",
    body: "지금 당장 재밌게 채울 수 있는 도파민을 정확하게 채워드려요.",
    icon: Zap
  },
  {
    title: "내 취향 저장",
    body: "좋아한 콘텐츠를 저장하고 언제든 다시 찾아보세요.",
    icon: Bookmark
  }
];

const helpItems = [
  {
    title: "뭘 볼지 고민될 때",
    body: "더 이상 헤매지 마세요. 당신을 위한 추천이 준비되어 있어요.",
    icon: SmilePlus
  },
  {
    title: "시간 순삭 콘텐츠 찾을 때",
    body: "중독성 강한 콘텐츠로 지루한 틈 없이 즐겨보세요.",
    icon: Flame
  },
  {
    title: "새로운 인생작을 만나고 싶을 때",
    body: "몰랐던 숨은 명작까지, 도파밍이 찾아드릴게요.",
    icon: Heart
  }
];

const platforms = [
  { platform: "넷플릭스", label: "넷플릭스" },
  { platform: "유튜브", label: "유튜브" },
  { platform: "웨이브", label: "웨이브" },
  { platform: "디즈니플러스", label: "디즈니+" },
  { platform: "티빙", label: "티빙" }
];

export default function AboutPage() {
  return (
    <div className="relative mx-auto max-w-6xl overflow-hidden pb-2 text-zinc-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(190,242,100,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(190,242,100,0.08) 1px, transparent 1px)",
          backgroundSize: "120px 48px, 80px 80px"
        }}
      />

      <div className="relative space-y-5 sm:space-y-6">
        <h1 className="text-center text-[17px] font-black tracking-normal text-white sm:text-[25px]">
          <span className="text-dopamine-lime">도파밍</span>은 이런 서비스예요
        </h1>

        <section className="grid grid-cols-3 gap-2 sm:gap-5">
          {featureCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="border border-dopamine-lime/35 bg-[#0d100c]/85 p-3 shadow-[0_0_24px_rgba(190,242,100,0.08)] sm:flex sm:min-h-[100px] sm:items-center sm:gap-5 sm:p-5"
                key={item.title}
              >
                <Icon className="text-dopamine-lime sm:shrink-0" size={34} strokeWidth={2.2} />
                <div className="mt-3 min-w-0 sm:mt-0">
                  <h2 className="text-[11px] font-black leading-tight text-white sm:text-[16px]">{item.title}</h2>
                  <p className="mt-2 text-[9px] leading-4 text-zinc-400 sm:text-[13px] sm:leading-5">{item.body}</p>
                </div>
              </div>
            );
          })}
        </section>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)] lg:items-start">
          <section className="space-y-3">
            <h2 className="text-[18px] font-black tracking-normal text-white sm:text-[22px]">
              <span className="text-dopamine-lime">도파밍</span>은 이렇게 도와드려요
            </h2>

            <div className="overflow-hidden border border-dopamine-lime/25 bg-[#080a08]/80">
              {helpItems.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div className="flex items-center gap-3 border-b border-dopamine-lime/10 px-3 py-3 last:border-b-0 sm:px-4" key={item.title}>
                    <Icon className="shrink-0 text-dopamine-lime" size={25} strokeWidth={2.1} />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[13px] font-black text-white sm:text-[15px]">{item.title}</h3>
                      <p className="mt-0.5 truncate text-[10px] text-zinc-500 sm:text-[12px]">{item.body}</p>
                    </div>
                    <ChevronRight className="shrink-0 text-zinc-300" size={18} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-[18px] font-black tracking-normal text-white sm:text-[22px]">
              <span className="text-dopamine-lime">도파밍</span>에서 볼 수 있는 콘텐츠
            </h2>

            <div className="grid grid-cols-6 gap-2 sm:gap-3">
              {platforms.map((item) => (
                <div
                  className="flex aspect-[1/0.92] min-h-[70px] flex-col items-center justify-center gap-2 border border-dopamine-lime/25 bg-[#090b09]/85 px-2 text-center sm:min-h-[92px]"
                  key={item.platform}
                >
                  <PlatformLogo platform={item.platform} size={34} />
                  <span className="text-[10px] font-semibold text-zinc-200 sm:text-[12px]">{item.label}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border border-dopamine-lime/30 bg-[#0d1008]/90 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-5 sm:p-4">
              <Zap className="size-12 fill-dopamine-lime text-dopamine-lime sm:size-16" strokeWidth={1.8} />
              <p className="min-w-0 text-[15px] font-black italic leading-6 text-white sm:text-[20px]">
                오늘의 도파민,
                <br />
                <span className="text-dopamine-lime">도파밍</span>이 채워드릴게요!
              </p>
              <Link
                className="col-span-2 inline-flex h-10 items-center justify-center gap-2 bg-dopamine-lime px-4 text-[12px] font-black text-zinc-950 sm:col-span-1 sm:h-11 sm:px-5 sm:text-[13px]"
                href="/feed?sort=popular"
              >
                지금 바로 도파밍 시작하기
                <ChevronRight size={16} />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
