import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { RecommendationGrid } from "@/components/RecommendationGrid";
import { getUserRecommendationItems } from "@/lib/recommendations";
import { getCurrentUser } from "@/lib/session";

export default async function MyRecommendationsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">내 추천은 로그인 후 볼 수 있어요</h1>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  const items = await getUserRecommendationItems(user.id);

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-bold text-dopamine-lime">내 프로필</p>
          <h1 className="mt-1 text-[24px] font-black text-white sm:text-[32px]">내가 올린 추천</h1>
        </div>
        <Link className="inline-flex h-10 items-center justify-center bg-white px-4 text-[13px] font-black text-zinc-950" href="/write">
          추천하기
        </Link>
      </section>

      {items.length === 0 ? (
        <EmptyState body="처음 올린 추천이 여기에 카드로 쌓여요." title="아직 올린 추천이 없어요." />
      ) : (
        <RecommendationGrid items={items} />
      )}
    </div>
  );
}
