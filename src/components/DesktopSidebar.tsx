import Link from "next/link";
import Image from "next/image";
import { Bookmark, Home, Info, PlusCircle, Search, Settings, ShieldAlert, UserRound } from "lucide-react";
import { APP_ICON_SRC, APP_NAME, navItems } from "@/lib/constants";
import type { PublicUser } from "@/lib/types";

const icons = {
  Home,
  Search,
  PlusCircle,
  Bookmark,
  UserRound
};

export function DesktopSidebar({ user }: { user: PublicUser | null }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#090b12] px-4 py-5 lg:block">
      <Link href="/" className="flex items-center gap-3 px-2">
        <Image src={APP_ICON_SRC} alt="" width={36} height={36} className="size-9 shrink-0" priority />
        <span>
          <span className="block text-[18px] font-black tracking-normal text-white">{APP_NAME}</span>
        </span>
      </Link>

      <nav className="mt-8 space-y-1">
        {navItems.map((item) => {
          const Icon = icons[item.icon];
          return (
            <Link
              href={item.href}
              key={item.label}
              className="flex h-11 items-center gap-3 px-3 text-[14px] font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <Icon size={19} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 border-t border-white/10 pt-4">
        <Link
          href="/about"
          className="flex h-10 items-center gap-3 px-3 text-[13px] text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <Info size={17} />
          도파밍 소개
        </Link>
        <Link
          href="/rules/spoiler"
          className="flex h-10 items-center gap-3 px-3 text-[13px] text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <ShieldAlert size={17} />
          스포일러 규칙
        </Link>
        <Link
          href="/settings"
          className="flex h-10 items-center gap-3 px-3 text-[13px] text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          <Settings size={17} />
          설정
        </Link>
      </div>

      <div className="absolute inset-x-4 bottom-5 border border-white/10 bg-white/[0.04] p-3">
        <p className="text-[12px] text-zinc-500">오늘의 구조자</p>
        <p className="mt-1 truncate text-[14px] font-semibold text-zinc-100">{user?.nickname ?? "로그인 전"}</p>
      </div>
    </aside>
  );
}
