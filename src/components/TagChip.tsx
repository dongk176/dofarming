import { cn } from "@/lib/utils";

export function TagChip({
  children,
  tone = "neutral"
}: {
  children: React.ReactNode;
  tone?: "neutral" | "pink" | "lime" | "violet";
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 border px-2.5 text-[12px] leading-none",
        tone === "neutral" && "border-white/10 bg-white/[0.04] text-zinc-300",
        tone === "pink" && "border-dopamine-pink/25 bg-dopamine-pink/10 text-pink-100",
        tone === "lime" && "border-dopamine-lime/25 bg-dopamine-lime/10 text-lime-100",
        tone === "violet" && "border-dopamine-violet/25 bg-dopamine-violet/10 text-violet-100"
      )}
    >
      {children}
    </span>
  );
}
