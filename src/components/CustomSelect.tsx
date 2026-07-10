"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type CustomSelectOption = {
  value: string;
  label: string;
  icon?: ReactNode;
};

export function CustomSelect({
  value,
  options,
  onChange,
  direction = "down",
  prefix,
  tone = "neutral",
  className
}: {
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  direction?: "down" | "up";
  prefix?: string;
  tone?: "neutral" | "lime";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  return (
    <div className={cn("relative min-w-0", className)} ref={rootRef}>
      <button
        aria-expanded={open}
        className={cn(
          "inline-flex h-10 w-full items-center justify-between gap-3 border pl-3 pr-4 text-left text-[13px] font-semibold outline-none transition",
          tone === "lime"
            ? "border-dopamine-lime/35 bg-dopamine-lime/10 text-lime-100 hover:bg-dopamine-lime/15"
            : "border-white/10 bg-black/20 text-zinc-200 hover:bg-white/[0.05]"
        )}
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {selected?.icon ? <span className="shrink-0">{selected.icon}</span> : null}
          <span className="min-w-0 truncate">
          {prefix ? <span className="text-zinc-500">{prefix} </span> : null}
          {selected?.label}
          </span>
        </span>
        <ChevronDown className={cn("shrink-0 transition", open && "rotate-180")} size={15} />
      </button>

      {open ? (
        <div
          className={cn(
            "absolute left-0 z-50 max-h-60 w-full overflow-y-auto border bg-[#11151d] p-1 shadow-2xl",
            tone === "lime" ? "border-dopamine-lime/25" : "border-white/10",
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2"
          )}
          role="listbox"
        >
          {options.map((option) => {
            const active = option.value === value;

            return (
              <button
                className={cn(
                  "flex h-9 w-full items-center justify-between gap-3 px-3 text-left text-[13px] transition",
                  active ? "bg-dopamine-lime/15 text-lime-100" : "text-zinc-300 hover:bg-white/[0.06]"
                )}
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                role="option"
                type="button"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  {option.icon ? <span className="shrink-0">{option.icon}</span> : null}
                  <span className="truncate">{option.label}</span>
                </span>
                {active ? <Check size={14} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
