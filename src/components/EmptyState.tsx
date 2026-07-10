export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-dashed border-white/12 bg-white/[0.03] p-8 text-center">
      <p className="text-[15px] font-semibold text-zinc-100">{title}</p>
      <p className="mt-2 text-[13px] text-zinc-400">{body}</p>
    </div>
  );
}
