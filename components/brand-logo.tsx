import Link from "next/link";
import { cn } from "@/lib/cn";

/** Text-only CtrlP wordmark in bold rounded display type. */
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
    <span
      className={cn(
        "font-display font-extrabold tracking-[-0.055em] leading-none",
        compact ? "text-xl" : "text-2xl",
        light ? "text-white" : "text-pine-900",
        className,
      )}
    >
      Ctrl<span className={light ? "text-brand-300" : "text-brand-600"}>P</span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label="CtrlP home" className="inline-flex items-center focus-visible:outline-none">
      {inner}
    </Link>
  );
}
