"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-700 text-white shadow-glow hover:bg-brand-800 hover:shadow-lift active:scale-[0.985] focus-visible:outline-brand-700 disabled:bg-brand-200 disabled:shadow-none",
  secondary:
    "border border-gray-200 bg-white text-brand-900 shadow-soft hover:border-brand-200 hover:bg-brand-50 active:scale-[0.985] focus-visible:outline-brand-500",
  ghost: "text-brand-800 hover:bg-brand-50 focus-visible:outline-brand-500",
  danger:
    "bg-clay-600 text-white shadow-sm hover:bg-clay-700 active:scale-[0.985] focus-visible:outline-clay-600 disabled:bg-clay-300",
  success:
    "bg-brand-600 text-white shadow-glow hover:bg-brand-700 active:scale-[0.985] focus-visible:outline-brand-600 disabled:bg-brand-300",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-[15px]",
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
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:active:scale-100",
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
