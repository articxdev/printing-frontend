import { cn } from "@/lib/cn";

export function spinner(className = "h-5 w-5") {
  return cn("inline-block animate-spin rounded-full border-2 border-gray-200 border-t-ink", className);
}

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-gray-200 border-t-ink ${className}`}
    />
  );
}

export function PageSpinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-gray-500">
      <Spinner className="h-7 w-7" />
      <span>{label}</span>
    </div>
  );
}
