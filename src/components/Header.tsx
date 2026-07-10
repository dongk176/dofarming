import Link from "next/link";
import Image from "next/image";
import { LogIn } from "lucide-react";
import { APP_ICON_SRC, APP_NAME } from "@/lib/constants";
import type { PublicUser } from "@/lib/types";

export function Header({ user }: { user: PublicUser | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#080a10]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-[18px] font-black text-white">
          <Image src={APP_ICON_SRC} alt="" width={32} height={32} className="size-8 shrink-0" priority />
          {APP_NAME}
        </Link>
        {user ? (
          <Link href="/profile" className="border border-white/10 px-3 py-2 text-[13px] text-zinc-200">
            {user.nickname}
          </Link>
        ) : (
          <Link href="/login" className="inline-flex items-center gap-1 bg-white px-3 py-2 text-[13px] font-semibold text-zinc-950">
            <LogIn size={15} />
            로그인
          </Link>
        )}
      </div>
    </header>
  );
}
