import Link from "next/link";
import { CreateRecommendationForm } from "@/components/CreateRecommendationForm";
import { getCurrentUser } from "@/lib/session";

export default async function WritePage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">추천 작성은 로그인 후 가능해요</h1>
        <p className="mt-2 text-[14px] leading-6 text-zinc-400">추천, 저장, 반응, 댓글, 신고는 안전한 커뮤니티 운영을 위해 로그인한 사용자만 사용할 수 있어요.</p>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[24px] font-black text-white sm:text-[32px]">이거 추천하기</h1>
      <p className="mt-2 text-[14px] text-zinc-400">이제 누군가의 심심함을 덜어줄 수 있어요.</p>
      <div className="mt-5">
        <CreateRecommendationForm />
      </div>
    </div>
  );
}
