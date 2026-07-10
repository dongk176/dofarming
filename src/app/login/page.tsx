import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/session";

const errorMessages: Record<string, string> = {
  google: "구글 로그인에 실패했어요. 잠시 후 다시 시도해주세요.",
  google_state: "로그인 요청이 만료됐어요. 다시 시도해주세요.",
  kakao: "카카오 로그인에 실패했어요. 잠시 후 다시 시도해주세요.",
  kakao_state: "로그인 요청이 만료됐어요. 다시 시도해주세요."
};

export default async function LoginPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  const params = (await searchParams) ?? {};
  const errorMessage = params.error ? errorMessages[params.error] : null;

  return (
    <div className="mx-auto max-w-md border border-white/10 bg-surface-raised p-5">
      <p className="text-[13px] font-bold text-dopamine-lime">로그인</p>
      <h1 className="mt-2 text-[24px] font-black text-white">도파밍 시작하기</h1>
      <p className="mt-3 text-[14px] leading-6 text-zinc-400">
        구글 또는 카카오 계정으로 빠르게 시작할 수 있어요.
      </p>
      {errorMessage ? <p className="mt-3 text-[13px] text-dopamine-pink">{errorMessage}</p> : null}

      <div className="mt-6">
        {user ? (
          <Link className="inline-flex h-12 w-full items-center justify-center bg-dopamine-lime text-[14px] font-black text-zinc-950" href="/">
            메인 페이지로 이동
          </Link>
        ) : (
          <LoginForm />
        )}
      </div>
      <p className="mt-5 text-center text-[12px] leading-5 text-zinc-500">
        계속 진행하면 도파밍의{" "}
        <Link className="text-zinc-300 underline underline-offset-4" href="/legal/terms">
          서비스 이용약관
        </Link>
        과{" "}
        <Link className="text-zinc-300 underline underline-offset-4" href="/legal/privacy">
          개인정보처리방침
        </Link>
        에 동의하는 것으로 간주됩니다.
      </p>
    </div>
  );
}
