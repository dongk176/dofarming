import Link from "next/link";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { getCurrentUser } from "@/lib/session";

export default async function OnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
        <h1 className="text-[22px] font-black text-white">로그인이 필요해요</h1>
        <Link className="mt-5 inline-flex h-11 w-full items-center justify-center bg-white text-[13px] font-black text-zinc-950" href="/login">
          로그인
        </Link>
      </div>
    );
  }

  return <OnboardingFlow />;
}
