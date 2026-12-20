import { Check, Circle, Loader2 } from "lucide-react";

import { cn } from "@/lib/cn";
import { STEP_LABELS, type StepperStep } from "@/lib/order-status";

export function Stepper({ current }: { current: StepperStep | null }) {
  const currentIndex = current ? STEP_LABELS.findIndex((s) => s.key === current) : -1;
  return (
    <ol className="space-y-3" aria-label="Order progress">
      {STEP_LABELS.map((step, i) => {
        const done = currentIndex > i || current === "done";
        const active = currentIndex === i && current !== "done";
        return (
          <li key={step.key} className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                done && "border-emerald-600 bg-emerald-600 text-white",
                active && "border-brand-700 bg-brand-50 text-brand-700",
                !done && !active && "border-gray-300 bg-white text-gray-400",
              )}
              aria-hidden
            >
              {done ? <Check className="h-4 w-4" /> : active ? <Loader2 className="h-4 w-4 animate-spin" /> : <Circle className="h-3 w-3" />}
            </span>
            <span className={cn("text-sm", done && "text-gray-800", active && "font-semibold text-ink", !done && !active && "text-gray-400")}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
