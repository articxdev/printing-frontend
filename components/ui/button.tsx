"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-pine-900 text-white shadow-glow hover:bg-brand-800 hover:shadow-lift active:scale-[0.985] focus-visible:outline-brand-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none",
  secondary:
    "border border-gray-300 bg-sheet text-ink hover:border-brand-500 hover:bg-brand-50/50 active:scale-[0.985] focus-visible:outline-brand-600",
  ghost: "text-gray-700 hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-brand-600",
  danger: "bg-clay-600 text-white hover:bg-clay-700 active:scale-[0.985] focus-visible:outline-clay-600 disabled:bg-clay-300",
  success: "bg-brand-600 text-white shadow-glow hover:bg-brand-700 active:scale-[0.985] focus-visible:outline-brand-600 disabled:bg-brand-300",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-xs",
  md: "h-11 px-5 text-sm sm:h-10",
  lg: "h-12 px-6 text-sm font-semibold sm:h-12",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading = false, fullWidth = false, disabled, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl font-display font-semibold tracking-[-0.01em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:active:scale-100",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden
          className="h-4 w-4 animate-spin rounded-full border-2 border-current/40 border-t-current"
        />
      )}
      {children}
    </button>
  );
});
