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
        "relative overflow-hidden rounded-2xl border bg-sheet p-5 shadow-card",
        tone === "danger" ? "border-clay-200" : tone === "success" ? "border-brand-200" : "border-gray-200/80",
      )}
    >
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          tone === "danger" ? "bg-clay-500" : tone === "success" ? "bg-brand-500" : "bg-brand-300",
        )}
        aria-hidden
      />
      <p className="eyebrow">{label}</p>
      <p className={cn("mt-2 text-[1.75rem] font-semibold tabular tracking-[-0.035em]", tone === "danger" ? "text-clay-700" : "text-pine-900")}>{value}</p>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{hint}</p>}
    </div>
  );
}
