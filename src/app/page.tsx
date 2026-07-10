import Image from "next/image";
import Link from "next/link";
import { RecommendationCard } from "@/components/RecommendationCard";
import { TodayRanking } from "@/components/TodayRanking";
import { getFeedItems } from "@/lib/recommendations";
import type { FeedItem } from "@/lib/types";

const homeFeatureCardSrc = "/images/home-feature-card.png";

function uniqueItems(items: FeedItem[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

function HomeRow({ title, items }: { title: string; items: FeedItem[] }) {
  return (
    <section className="space-y-3">
      <h2 className="text-[22px] font-black leading-tight text-white sm:text-[28px]">{title}</h2>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {items.map((item) => (
          <div className="w-[78vw] max-w-[330px] shrink-0 snap-start sm:w-[300px] xl:w-[320px]" key={item.id}>
            <RecommendationCard item={item} singleLineText />
          </div>
        ))}
      </div>
    </section>
  );
}

function HomeFeatureCard() {
  return (
    <Link aria-label="도파밍 소개 보기" className="block lg:w-2/3" href="/about">
      <div className="relative aspect-[1672/941] w-full overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
        <Image
          src={homeFeatureCardSrc}
          alt="뭘 볼지 고민될 땐, 도파밍. 유튜브부터 OTT까지 당신의 도파민을 채워줄 콘텐츠를 추천합니다."
          fill
          className="object-cover"
          priority
          sizes="(min-width: 1024px) min(534px, calc((100vw - 640px) * 0.6667)), calc(100vw - 32px)"
        />
      </div>
    </Link>
  );
}

function HomeTopSection({ rankingItems }: { rankingItems: FeedItem[] }) {
  return (
    <section className="-mx-4 -mt-4 sm:-mx-6 lg:mx-0 lg:mt-0 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch lg:gap-5">
      <HomeFeatureCard />
      <div className="hidden lg:block">
        <TodayRanking items={rankingItems} className="h-full" maxItems={10} />
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [
    popularItems,
    mealItems,
    sleepItems,
    weekendItems,
    timeSinkItems,
    healingItems,
    tearItems,
    hiddenGemItems,
    dopamineItems,
    immersionItems
  ] = await Promise.all([
    getFeedItems({ sort: "popular", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "밥 먹을 때", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "자기 전", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "주말에 몰아보기", limit: 24 }),
    getFeedItems({ sort: "popular", tag: "시간순삭", limit: 24 }),
    getFeedItems({ sort: "popular", tag: "힐링됨", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "눈물 콧물 쏟아짐", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "숨겨진 띵작", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "도파민 터짐", limit: 12 }),
    getFeedItems({ sort: "popular", tag: "몰입감", limit: 12 })
  ]);

  const weekendTimeSinkItems = uniqueItems([
    ...weekendItems.filter((item) => item.dopamineTags.includes("시간순삭")),
    ...timeSinkItems.filter((item) => item.situationTags.includes("주말에 몰아보기")),
    ...weekendItems,
    ...timeSinkItems
  ]).slice(0, 12);

  const sections = [
    { title: "🔥 오늘의 인기 도파민", items: popularItems },
    { title: "🍚 밥 먹을 때", items: mealItems },
    { title: "🌙 자기 전에", items: sleepItems },
    { title: "⏱️ 주말에 시간 순삭", items: weekendTimeSinkItems },
    { title: "🌿 힐링됨", items: healingItems },
    { title: "😭 눈물 콧물 쏟아짐", items: tearItems.length > 0 ? tearItems : healingItems },
    { title: "💎 숨겨진 띵작", items: hiddenGemItems.length > 0 ? hiddenGemItems : popularItems },
    { title: "⚡ 도파민 터짐", items: dopamineItems },
    { title: "🎬 몰입감 999,999%", items: immersionItems }
  ];

  return (
    <div className="space-y-9">
      <HomeTopSection rankingItems={popularItems} />
      {sections.map((section) => (
        <HomeRow items={section.items} key={section.title} title={section.title} />
      ))}
    </div>
  );
}
