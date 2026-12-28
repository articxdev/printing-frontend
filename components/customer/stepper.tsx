import { Check, Circle, Loader2 } from "lucide-react";

import { cn } from "@/lib/cn";
import { STEP_LABELS, type StepperStep } from "@/lib/order-status";

export function Stepper({ current }: { current: StepperStep | null }) {
  const currentIndex = current ? STEP_LABELS.findIndex((s) => s.key === current) : -1;
  return (
    <ol className="space-y-0" aria-label="Order progress">
      {STEP_LABELS.map((step, i) => {
        const done = currentIndex > i || current === "done";
        const active = currentIndex === i && current !== "done";
        const last = i === STEP_LABELS.length - 1;
        return (
          <li key={step.key} className="relative flex items-center gap-4 pb-5 last:pb-0">
            {!last && (
              <span
                className={cn("absolute left-[13px] top-8 h-[calc(100%-2rem)] w-px", done ? "bg-brand-600" : "bg-gray-200")}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                done && "border-brand-700 bg-brand-700 text-white",
                active && "border-brand-600 bg-brand-50 text-brand-700 ring-4 ring-brand-100",
                !done && !active && "border-gray-300 bg-sheet text-gray-400",
              )}
              aria-hidden
            >
              {done ? <Check className="h-3.5 w-3.5" /> : active ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Circle className="h-2.5 w-2.5" />}
            </span>
            <span
              className={cn(
                "font-display text-sm transition-colors",
                done && "font-medium text-ink",
                active && "font-semibold text-brand-900",
                !done && !active && "text-gray-400",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
