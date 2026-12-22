import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded bg-gray-200", className)} />;
}

export function CardSkeleton() {
  return (
    <div className="surface-card p-5 sm:p-7">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="mt-4 h-7 w-1/2" />
      <Skeleton className="mt-4 h-3 w-full" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
