"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      className="inline-flex h-11 items-center justify-center gap-2 border border-white/10 bg-white/[0.04] px-4 text-[13px] font-semibold text-zinc-100"
      onClick={logout}
      type="button"
    >
      <LogOut size={16} />
      로그아웃
    </button>
  );
}
