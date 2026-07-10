import { notFound } from "next/navigation";
import { CommentList } from "@/components/CommentList";
import { CommentForm } from "@/components/CommentForm";
import { PlatformLogo } from "@/components/PlatformLogo";
import { ReactionButtons } from "@/components/ReactionButtons";
import { RecommendationViewTracker } from "@/components/RecommendationViewTracker";
import { SaveButton } from "@/components/SaveButton";
import { ShareButton } from "@/components/ShareButton";
import { SpoilerBlock } from "@/components/SpoilerBlock";
import { getRecommendationDetail } from "@/lib/recommendations";

export default async function RecommendationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getRecommendationDetail(id);

  if (!item) {
    notFound();
  }

  const previewUrl = item.thumbnailUrl ?? `/api/link-thumbnail?url=${encodeURIComponent(item.url)}`;
  const thumbnailStyle = {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.12)), url("${previewUrl}")`
  };

  return (
    <div className="mx-auto -mt-4 max-w-5xl lg:-mt-8">
      <RecommendationViewTracker recommendationId={item.id} />
      <article className="space-y-5">
        <section className="space-y-3">
          <div className="-mx-4 aspect-video bg-black/30 bg-cover bg-center sm:-mx-6 lg:-mx-8" style={thumbnailStyle} />

          <div className="space-y-3">
            <div className="space-y-1">
              <h1 className="text-[24px] font-black leading-tight text-white sm:text-[34px]">{item.title}</h1>

              <SpoilerBlock contentType="recommendation" spoilerLevel={item.spoilerLevel}>
                <p className="max-w-3xl text-[16px] leading-6 text-zinc-100">{item.shortReason}</p>
              </SpoilerBlock>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
              <a
                className="inline-flex h-11 min-w-0 items-center justify-center gap-2.5 whitespace-nowrap bg-white/[0.06] px-5 text-[16px] font-black text-zinc-100 transition hover:bg-white/[0.1]"
                href={`/api/recommendations/${item.id}/source-click`}
                rel="noreferrer"
                target="_blank"
              >
                <PlatformLogo platform={item.platform} size={22} />
                보기
              </a>
              <ShareButton title={item.title} />
              <SaveButton recommendationId={item.id} initialSaved={item.isSaved} />
            </div>
          </div>
        </section>

        <ReactionButtons
          initialActiveTypes={item.userReactionTypes}
          initialCounts={{
            boredom_escaped: item.boredomEscapedCount,
            dopamine_hit: item.dopamineHitCount,
            not_for_me: item.notForMeCount,
            watched: item.watchedCount
          }}
          recommendationId={item.id}
        />
        <CommentForm recommendationId={item.id} />

        <section className="space-y-2">
          <h2 className="text-[17px] font-bold text-white">댓글</h2>
          <CommentList comments={item.comments} />
        </section>
      </article>
    </div>
  );
}
