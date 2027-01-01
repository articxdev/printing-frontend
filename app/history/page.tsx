"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight, History } from "lucide-react";
import Link from "next/link";

import { useAppConfig } from "@/app/providers";
import { CtrlPLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Skeleton } from "@/components/ui/skeleton";
import { TestModeBanner } from "@/components/ui/test-mode-banner";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatRupees } from "@/lib/format";
import { statusLabel } from "@/lib/order-status";

const TONES: Record<string, "success" | "danger" | "warning" | "info" | "purple" | "neutral"> = {
  DONE: "success",
  FAILED: "danger",
  STALE: "danger",
  PAYMENT_PENDING: "warning",
  QUEUED: "info",
  PRINTING: "info",
  REFUND_INITIATED: "purple",
  REFUNDED: "purple",
};

export default function HistoryPage() {
  const { supportContact } = useAppConfig();
  const history = useQuery({ queryKey: ["my-orders"], queryFn: api.myOrders, retry: false });
  const items = history.data?.items ?? [];

  return (
    <div className="min-h-dvh">
      <TestModeBanner />
      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between px-5">
          <CtrlPLogo />
          <Link href="/" className="quiet-link inline-flex items-center gap-1 text-xs font-medium">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md space-y-5 px-4 py-6 pb-12">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
            <History className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="eyebrow">This browser</p>
            <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-pine-900">My orders</h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-gray-600">
          Orders made from this browser in the last {history.data?.days ?? 30} days. No account needed — keeping your browser
          cookies lets you find your orders here.
        </p>

        {history.isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        )}

        {history.isError && <ErrorBanner message={errorMessage(history.error)} onRetry={() => history.refetch()} />}

        {!history.isLoading && !history.isError && items.length === 0 && (
          <Card>
            <EmptyState
              icon={<History className="h-7 w-7" />}
              title="No orders on this browser yet"
              description="Scan the QR code on a CtrlP kiosk to print your first document. Your orders will appear here automatically."
              action={<Link href="/" className="font-medium text-brand-700 underline">Go home</Link>}
            />
          </Card>
        )}

        {items.length > 0 && (
          <ul className="space-y-3">
            {items.map((o) => (
              <li key={o.order_id}>
                <Link
                  href={`/order/${o.order_id}?h=${encodeURIComponent(o.history_token)}`}
                  className="surface-card flex items-center justify-between gap-3 p-4 hover:border-brand-200 hover:shadow-lift"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="selectable font-mono text-xs font-semibold text-ink">{o.order_id}</span>
                      <Badge tone={TONES[o.status] ?? "neutral"}>{statusLabel(o.status)}</Badge>
                    </div>
                    <p className="mt-1 truncate text-xs text-gray-600">
                      {o.filename || "Document"} · {formatRupees(o.amount_paise)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-400">{formatDateTime(o.created_at)}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="text-center text-xs text-gray-500">
          Need help with an order? Contact <span className="font-semibold text-brand-900">{supportContact}</span> with your order ID.
        </p>
        <SiteFooter compact />
      </main>
    </div>
  );
}
