import { DesktopSidebar } from "@/components/DesktopSidebar";
import { Header } from "@/components/Header";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import type { PublicUser } from "@/lib/types";

export function AppShell({ children, user }: { children: React.ReactNode; user: PublicUser | null }) {
  return (
    <div className="min-h-screen bg-surface-base text-zinc-100">
      <DesktopSidebar user={user} />
      <div className="lg:pl-64">
        <Header user={user} />
        <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
