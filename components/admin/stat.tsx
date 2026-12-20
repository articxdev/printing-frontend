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
        "rounded-xl border bg-white p-4 shadow-card",
        tone === "danger" ? "border-red-200" : tone === "success" ? "border-emerald-200" : "border-gray-200",
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={cn("mt-1 text-2xl font-bold tabular-nums", tone === "danger" ? "text-red-700" : "text-ink")}>{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
