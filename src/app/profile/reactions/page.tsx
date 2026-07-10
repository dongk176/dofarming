import Link from "next/link";
import { BarChart3, Eye, Flame, Frown, MessageCircle, PartyPopper, Trophy } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PlatformLogo } from "@/components/PlatformLogo";
import { getCurrentUser } from "@/lib/session";
import { getReceivedEngagementAnalysis } from "@/lib/stats";
import { clampText } from "@/lib/utils";

const reactionSummary = [
  { key: "boredom_escaped", label: "재밌었어요", icon: PartyPopper },
  { key: "dopamine_hit", label: "도파민 채워짐", icon: Flame },
  { key: "watched", label: "봤어요", icon: Eye },
  { key: "not_for_me", label: "별로였어요", icon: Frown }
] as const;

export default async function ProfileReactionsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">받은 반응은 로그인 후 볼 수 있어요</h1>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  const analysis = await getReceivedEngagementAnalysis(user.id);
  const totalEngagement = analysis.totals.reactions + analysis.totals.comments + analysis.totals.saves;

  return (
    <div className="space-y-5">
      <section className="border border-white/10 bg-surface-raised p-5">
        <div className="flex items-center gap-2 text-dopamine-lime">
          <BarChart3 size={18} />
          <p className="text-[13px] font-bold">내 프로필 분석</p>
        </div>
        <h1 className="mt-2 text-[24px] font-black text-white sm:text-[32px]">받은 반응</h1>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { label: "전체 반응", value: analysis.totals.reactions, icon: Trophy },
            { label: "댓글", value: analysis.totals.comments, icon: MessageCircle },
            { label: "저장", value: analysis.totals.saves, icon: BarChart3 }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div className="border border-white/10 bg-black/20 p-4" key={item.label}>
                <Icon className="text-dopamine-pink" size={18} />
                <p className="mt-3 text-[12px] text-zinc-500">{item.label}</p>
                <p className="mt-1 text-[24px] font-black text-white">{item.value}</p>
              </div>
            );
          })}
        </div>
      </section>

      {totalEngagement === 0 ? (
        <EmptyState body="내가 올린 추천에 반응이나 댓글이 달리면 여기에 분석으로 보여드려요." title="아직 받은 반응이 없어요." />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {reactionSummary.map((item) => {
              const Icon = item.icon;
              return (
                <div className="border border-white/10 bg-surface-raised p-4" key={item.key}>
                  <Icon className="text-dopamine-lime" size={18} />
                  <p className="mt-3 text-[12px] text-zinc-500">{item.label}</p>
                  <p className="mt-1 text-[22px] font-black text-white">{analysis.totals.byReaction[item.key]}</p>
                </div>
              );
            })}
          </section>

          <section className="space-y-3">
            <h2 className="text-[18px] font-black text-white">최근 받은 활동</h2>
            <div className="divide-y divide-white/10 border border-white/10 bg-surface-raised">
              {analysis.events.map((event) => (
                <Link className="block p-4 transition hover:bg-white/[0.04]" href={`/recommendations/${event.recommendationId}`} key={`${event.kind}:${event.id}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-dopamine-lime/20 bg-dopamine-lime/10 px-2 py-1 text-[12px] font-bold text-lime-100">{event.label}</span>
                    <span className="text-[12px] text-zinc-500">{new Date(event.createdAt).toLocaleString("ko-KR")}</span>
                  </div>
                  <p className="mt-2 text-[14px] font-bold text-white">{event.title}</p>
                  <p className="mt-1 text-[13px] text-zinc-400">
                    {event.nickname}
                    {event.kind === "comment" && event.body ? ` · ${clampText(event.body, 80)}` : ""}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-[18px] font-black text-white">게시물별 반응</h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {analysis.posts.map((post) => {
                const activeReactions = reactionSummary.filter((item) => post.reactions[item.key] > 0);

                return (
                  <Link className="border border-white/10 bg-surface-raised p-4 transition hover:bg-[#151923]" href={`/recommendations/${post.id}`} key={post.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-bold text-white">{post.title}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-zinc-500">
                          <PlatformLogo platform={post.platform} size={14} />
                          {post.platform}
                        </p>
                      </div>
                      <span className="shrink-0 text-[12px] text-zinc-500">{new Date(post.createdAt).toLocaleDateString("ko-KR")}</span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="bg-black/20 p-3">
                        <p className="text-[11px] text-zinc-500">반응</p>
                        <p className="mt-1 text-[18px] font-black text-white">{post.reactionCount}</p>
                      </div>
                      <div className="bg-black/20 p-3">
                        <p className="text-[11px] text-zinc-500">댓글</p>
                        <p className="mt-1 text-[18px] font-black text-white">{post.commentCount}</p>
                      </div>
                      <div className="bg-black/20 p-3">
                        <p className="text-[11px] text-zinc-500">저장</p>
                        <p className="mt-1 text-[18px] font-black text-white">{post.saveCount}</p>
                      </div>
                    </div>

                    {activeReactions.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {activeReactions.map((item) => (
                          <span className="border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[12px] font-semibold text-zinc-200" key={item.key}>
                            {item.label} <strong className="text-dopamine-lime">{post.reactions[item.key]}</strong>
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {post.latestComment ? (
                      <p className="mt-4 border-l-2 border-dopamine-lime/50 pl-3 text-[13px] leading-6 text-zinc-300">
                        {post.latestComment.nickname}: {clampText(post.latestComment.body, 90)}
                      </p>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
