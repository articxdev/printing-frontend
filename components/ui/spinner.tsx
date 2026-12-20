export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-brand-200 border-t-brand-700 ${className}`}
    />
  );
}

export function PageSpinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-sm text-gray-500">
      <Spinner className="h-9 w-9" />
      <span className="tracking-wide">{label}</span>
    </div>
  );
}
