"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Home, PlusCircle, Search, UserRound } from "lucide-react";
import { navItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

const icons = {
  Home,
  Search,
  PlusCircle,
  Bookmark,
  UserRound
};

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#090b12]/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = icons[item.icon];
          const baseHref = item.href.split("?")[0] ?? item.href;
          const active = baseHref === "/" ? pathname === "/" : pathname.startsWith(baseHref);

          return (
            <Link
              className={cn(
                "flex h-12 flex-col items-center justify-center gap-1 text-[11px] text-zinc-500 transition",
                active && "bg-white/[0.06] text-zinc-100"
              )}
              href={item.href}
              key={item.label}
            >
              <Icon aria-hidden="true" size={19} strokeWidth={2.1} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
