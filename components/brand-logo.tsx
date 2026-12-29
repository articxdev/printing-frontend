import Link from "next/link";
import { cn } from "@/lib/cn";

/** Modern typographic CtrlP brand lockup. */
export function CtrlPLogo({
  href = "/",
  light = false,
  compact = false,
  className,
}: {
  href?: string | null;
  light?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-extrabold tracking-[-0.06em] shadow-card ring-1 ring-inset",
          light
            ? "bg-brand-500 text-pine-950 ring-white/25"
            : "bg-pine-900 text-brand-300 ring-white/15",
        )}
        aria-hidden
      >
        CP
      </span>
      {!compact && (
        <span
          className={cn(
            "font-display text-lg font-bold tracking-[-0.05em]",
            light ? "text-white" : "text-pine-900",
          )}
        >
          Ctrl<span className={light ? "text-brand-300" : "text-brand-600"}>P</span>
        </span>
      )}
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label="CtrlP home" className="inline-flex items-center focus-visible:outline-none">
      {inner}
    </Link>
  );
}
