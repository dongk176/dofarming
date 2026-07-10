import { cn } from "@/lib/utils";

export function MetricBadge({
  label,
  value,
  accent = false
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-2 py-1 text-[12px]",
        accent ? "border-dopamine-lime/25 bg-dopamine-lime/10 text-lime-100" : "border-white/10 bg-black/20 text-zinc-300"
      )}
    >
      <strong className="font-semibold text-zinc-100">{value}</strong>
      <span>{label}</span>
    </span>
  );
}
