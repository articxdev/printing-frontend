import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "danger" | "success";
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border bg-white p-5 shadow-card",
        tone === "danger" ? "border-clay-200" : tone === "success" ? "border-brand-200" : "border-gray-200",
      )}
    >
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          tone === "danger" ? "bg-clay-500" : tone === "success" ? "bg-brand-500" : "bg-brand-200",
        )}
        aria-hidden
      />
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-500">{label}</p>
      <p className={cn("mt-2 font-display text-2xl font-semibold tabular-nums tracking-tight", tone === "danger" ? "text-clay-700" : "text-brand-950")}>{value}</p>
      {hint && <p className="mt-2 text-xs leading-relaxed text-gray-500">{hint}</p>}
    </div>
  );
}
