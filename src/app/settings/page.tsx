import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";
import { getCurrentUser } from "@/lib/session";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">설정은 로그인 후 볼 수 있어요</h1>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section>
        <p className="text-[13px] font-bold text-dopamine-lime">설정</p>
        <h1 className="mt-1 text-[24px] font-black text-white sm:text-[32px]">계정 관리</h1>
      </section>

      <section className="divide-y divide-white/10 border border-white/10 bg-surface-raised">
        {[
          ["계정 정보", user.nickname, null],
          ["로그인 방식", "소셜 로그인", null],
          ["온보딩 다시 설정", "취향을 다시 고르기", "/onboarding"],
          ["스포일러 규칙 보기", "스포일러는 바로 퇴장입니다", "/rules/spoiler"],
          ["서비스 이용약관", "도파밍 이용 조건", "/legal/terms"],
          ["개인정보처리방침", "개인정보 수집·이용 안내", "/legal/privacy"],
          ["회원 탈퇴", "MVP에서는 API만 준비", null]
        ].map(([label, value, href]) => (
          <div className="flex items-center justify-between gap-3 px-4 py-4" key={label}>
            <p className="text-[14px] font-semibold text-zinc-100">{label}</p>
            {href ? (
              <Link className="text-right text-[13px] text-zinc-400 underline underline-offset-4" href={href}>
                {value}
              </Link>
            ) : (
              <p className="text-right text-[13px] text-zinc-500">{value}</p>
            )}
          </div>
        ))}
      </section>

      <div className="flex gap-2">
        <Link className="inline-flex h-11 items-center justify-center border border-white/10 bg-white/[0.04] px-4 text-[13px] font-semibold text-zinc-100" href="/onboarding">
          온보딩 다시 설정
        </Link>
        <LogoutButton />
      </div>
    </div>
  );
}
