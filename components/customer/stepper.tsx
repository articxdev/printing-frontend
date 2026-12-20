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
                className={cn(
                  "absolute left-[15px] top-9 h-[calc(100%-2rem)] w-px rounded-full",
                  done ? "bg-brand-300" : "bg-gray-200",
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                done && "border-brand-600 bg-brand-600 text-white shadow-glow",
                active && "border-brand-600 bg-brand-50 text-brand-700 ring-4 ring-brand-100",
                !done && !active && "border-gray-300 bg-white text-gray-400",
              )}
              aria-hidden
            >
              {done ? <Check className="h-4 w-4" /> : active ? <Loader2 className="h-4 w-4 animate-spin" /> : <Circle className="h-3 w-3" />}
            </span>
            <span
              className={cn(
                "text-sm transition-colors",
                done && "font-medium text-brand-900",
                active && "font-semibold text-ink",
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
