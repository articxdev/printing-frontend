import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "purple" | "clay";

const tones: Record<Tone, string> = {
  neutral: "bg-gray-100 text-gray-700 border-gray-200",
  success: "bg-brand-50 text-brand-800 border-brand-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-clay-50 text-clay-800 border-clay-200",
  info: "bg-brand-50 text-brand-800 border-brand-200",
  purple: "bg-clay-50 text-clay-800 border-clay-200",
  clay: "bg-clay-50 text-clay-800 border-clay-200",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]", tones[tone], className)}
      {...props}
    />
  );
}
