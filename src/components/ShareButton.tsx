"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState(false);

  async function share() {
    const url = window.location.href;
    setPending(true);

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // User-cancelled native share dialogs should not surface as page errors.
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      aria-label={copied ? "링크 복사됨" : "공유"}
      className="inline-flex h-11 w-12 shrink-0 items-center justify-center border border-white/10 bg-white/[0.04] text-zinc-100 transition hover:bg-white/[0.08]"
      disabled={pending}
      onClick={share}
      type="button"
    >
      <Share2 size={20} />
    </button>
  );
}
