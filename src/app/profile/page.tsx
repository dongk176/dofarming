import Link from "next/link";
import { Bookmark, MessageCircle, Settings, Trophy, Upload } from "lucide-react";
import { MetricBadge } from "@/components/MetricBadge";
import { getCurrentUser } from "@/lib/session";
import { getUserStats } from "@/lib/stats";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">프로필은 로그인 후 볼 수 있어요</h1>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  const stats = await getUserStats(user.id);

  return (
    <div className="space-y-5">
      <section className="border border-white/10 bg-surface-raised p-5">
        <p className="text-[13px] font-bold text-dopamine-lime">대표 칭호 · 심심구조대</p>
        <h1 className="mt-2 text-[26px] font-black text-white sm:text-[34px]">{user.nickname}</h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <MetricBadge label="추천" value={stats.recommendationCount} />
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[
          { label: "저장된 횟수", value: stats.saveCount, icon: Bookmark },
          { label: "받은 감상 후기", value: stats.commentCount, icon: MessageCircle }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div className="border border-white/10 bg-surface-raised p-4" key={item.label}>
              <Icon className="text-dopamine-pink" size={18} />
              <p className="mt-3 text-[12px] text-zinc-500">{item.label}</p>
              <p className="mt-1 text-[22px] font-black text-white">{item.value}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {[
          { href: "/profile/recommendations", label: "내가 올린 추천", icon: Upload },
          { href: "/profile/reactions", label: "받은 반응", icon: Trophy },
          { href: "/saved", label: "저장한 콘텐츠", icon: Bookmark },
          { href: "/settings", label: "설정", icon: Settings }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link className="flex h-14 items-center gap-3 border border-white/10 bg-surface-raised px-4 text-[14px] font-semibold text-zinc-100" href={item.href} key={item.label}>
              <Icon size={17} />
              {item.label}
            </Link>
          );
        })}
      </section>
    </div>
  );
}
