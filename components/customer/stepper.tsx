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
                className={cn("absolute left-[11px] top-7 h-[calc(100%-1.5rem)] w-px", done ? "bg-brand-600" : "bg-gray-200")}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                done && "border-ink bg-ink text-white",
                active && "border-ink bg-sheet text-ink",
                !done && !active && "border-gray-300 bg-sheet text-gray-400",
              )}
              aria-hidden
            >
              {done ? <Check className="h-3.5 w-3.5" /> : active ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Circle className="h-2.5 w-2.5" />}
            </span>
            <span
              className={cn(
                "text-sm transition-colors",
                done && "font-medium text-ink",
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
