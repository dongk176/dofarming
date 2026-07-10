import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { PlatformLogo } from "@/components/PlatformLogo";
import { RecommendationGrid } from "@/components/RecommendationGrid";
import { platforms } from "@/lib/constants";
import { getSavedItems } from "@/lib/recommendations";
import { getCurrentUser } from "@/lib/session";
import { cn } from "@/lib/utils";

function buildSavedHref(platform: string) {
  return platform ? `/saved?platform=${encodeURIComponent(platform)}` : "/saved";
}

export default async function SavedPage({
  searchParams
}: {
  searchParams?: Promise<{ platform?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const selectedPlatform = params?.platform && (platforms as readonly string[]).includes(params.platform) ? params.platform : "";

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">저장함은 로그인 후 볼 수 있어요</h1>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  const items = await getSavedItems(user.id);
  const filteredItems = selectedPlatform ? items.filter((item) => item.platform === selectedPlatform) : items;
  const filterOptions = ["", ...platforms];

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-1">
        <h1 className="text-[24px] font-black text-white sm:text-[32px]">나중에 볼 것들</h1>
        <p className="text-[13px] text-zinc-500">
          {selectedPlatform ? `${selectedPlatform} 저장 ${filteredItems.length}개` : `전체 저장 ${items.length}개`}
        </p>
      </section>

      <section className="flex gap-2 overflow-x-auto pb-1">
        {filterOptions.map((platform) => {
          const active = platform === selectedPlatform;

          return (
            <Link
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 border px-3 py-2 text-[12px] font-semibold transition",
                active
                  ? "border-dopamine-lime/50 bg-dopamine-lime/15 text-lime-100"
                  : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/20 hover:bg-white/[0.07]"
              )}
              href={buildSavedHref(platform)}
              key={platform || "all"}
            >
              {platform ? <PlatformLogo platform={platform} size={14} /> : null}
              {platform || "전체"}
            </Link>
          );
        })}
      </section>

      {items.length === 0 ? (
        <EmptyState body="나중에 보고 싶은 콘텐츠를 저장해보세요." title="아직 저장한 추천이 없어요." />
      ) : filteredItems.length === 0 ? (
        <EmptyState body="다른 플랫폼 필터를 선택해보세요." title={`${selectedPlatform}에 저장한 추천이 없어요.`} />
      ) : (
        <RecommendationGrid items={filteredItems} />
      )}
    </div>
  );
}
