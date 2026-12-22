import { AlertCircle } from "lucide-react";

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-900">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-clay-700" aria-hidden />
      <span className="flex-1 leading-relaxed">{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-4 hover:text-clay-700">
          Retry
        </button>
      )}
    </div>
  );
}
