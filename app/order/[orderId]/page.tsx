"use client";

import { AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAppConfig } from "@/app/providers";
import { SiteFooter } from "@/components/site-footer";
import { CtrlPLogo } from "@/components/brand-logo";
import { Stepper } from "@/components/customer/stepper";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { PageSpinner } from "@/components/ui/spinner";
import { TestModeBanner } from "@/components/ui/test-mode-banner";
import { api, ApiError } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatRupees } from "@/lib/format";
import { currentStep, isProblem, isTerminal, PROBLEM_MESSAGE, statusLabel } from "@/lib/order-status";
import { loadOrderStatus, saveOrderStatus } from "@/lib/session";
import { useOnline } from "@/lib/use-online";

function OrderView() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId ?? "";
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const h = searchParams.get("h") ?? "";
  const { supportContact: fallbackSupport } = useAppConfig();
  const online = useOnline();
  const [pendingLong, setPendingLong] = useState(false);

  const order = useQuery({
    queryKey: ["order", orderId, token || h],
    queryFn: () => (token ? api.getOrder(orderId, token) : api.getOrderByHistoryToken(orderId, h)),
    enabled: Boolean(orderId && (token || h)),
    retry: 1,
    refetchInterval: (query) => {
      const err = query.state.error;
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) return false;
      const data = query.state.data;
      if (data && isTerminal(data.status)) return false;
      return 3000;
    },
  });

  const data = order.data;
  const status = data?.status;

  useEffect(() => {
    if (orderId && token) saveOrderStatus({ orderId, token });
  }, [orderId, token]);

  useEffect(() => {
    setPendingLong(false);
    if (status !== "PAYMENT_PENDING") return;
    // Payments can take a while to confirm. After three minutes we point the
    // customer at support instead of letting them wait forever.
    const t = window.setTimeout(() => setPendingLong(true), 3 * 60_000);
    return () => window.clearTimeout(t);
  }, [status]);

  const support = data?.support_contact?.trim() || fallbackSupport;
  const notFound = order.error instanceof ApiError && order.error.status === 404;

  return (
    <div className="min-h-dvh">
      <TestModeBanner />
      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between px-5">
          <CtrlPLogo />
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-4 w-px bg-gray-300" aria-hidden />
            <span className="selectable max-w-[42vw] truncate font-mono text-[11px] text-gray-600">{orderId}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md animate-fade-up space-y-5 px-5 py-7 pb-20 sm:px-4">
        {!online && <ErrorBanner message="You are offline. We will keep trying to reconnect." />}

        {!token && !h && (
          <Card>
            <h1 className="text-lg font-semibold tracking-tight">Order link incomplete</h1>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              We could not find the secure token for this order in this tab. Scan the kiosk QR code again or open the link you
              were given.
            </p>
          </Card>
        )}

        {(token || h) && order.isLoading && <PageSpinner label="Loading your order…" />}

        {(token || h) && notFound && (
          <Card className="space-y-3">
            <h1 className="text-lg font-semibold tracking-tight">Order not found</h1>
            <p className="text-sm leading-relaxed text-gray-600">This order does not exist, or the link is no longer valid.</p>
            <p className="text-sm text-gray-600">
              Support: <span className="font-semibold text-brand-900">{support}</span>
            </p>
          </Card>
        )}

        {(token || h) && order.isError && !notFound && (
          <ErrorBanner message={errorMessage(order.error)} onRetry={() => order.refetch()} />
        )}

        {data && (
          <>
            <Card className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-gray-200/80 pb-5">
                <div>
                  <p className="eyebrow">Order status</p>
                  <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-pine-900">{statusLabel(data.status)}</h1>
                </div>
                <Badge
                  tone={
                    data.status === "DONE"
                      ? "success"
                      : isProblem(data.status)
                        ? "danger"
                        : data.status === "REFUNDED" || data.status === "REFUND_INITIATED"
                          ? "clay"
                          : data.status === "PAYMENT_PENDING"
                            ? "warning"
                            : "info"
                  }
                >
                  {data.status.replaceAll("_", " ")}
                </Badge>
              </div>

              {data.status === "DONE" && (
                <div className="flex items-start gap-3 rounded-lg border border-brand-200 bg-brand-50 p-4 text-brand-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
                  <div>
                    <p className="font-semibold">Your pages are ready</p>
                    <p className="mt-0.5 text-sm text-brand-800">Please collect them from the kiosk.</p>
                  </div>
                </div>
              )}

              {isProblem(data.status) && (
                <div className="space-y-3 rounded-lg border border-clay-200 bg-clay-50 p-4 text-clay-900">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-clay-600" aria-hidden />
                    <p className="text-sm font-semibold">{PROBLEM_MESSAGE}</p>
                  </div>
                  <p className="text-sm">
                    Support: <span className="font-semibold">{support}</span>
                  </p>
                  <CopyButton value={orderId} label="Copy order ID" />
                </div>
              )}

              {(data.status === "REFUND_INITIATED" || data.status === "REFUNDED") && (
                <div className="rounded-lg border border-clay-200 bg-clay-50 p-4 text-sm text-clay-900">
                  <p className="font-semibold">{data.message}</p>
                  {data.refund_status && <p className="mt-1.5">Refund status: {data.refund_status}</p>}
                  <p className="mt-1.5 leading-relaxed">Refunds go back to the original payment method and can take several business days.</p>
                </div>
              )}

              {(data.status === "EXPIRED" || data.status === "CANCELLED") && (
                <div className="rounded-lg bg-gray-100 p-4 text-sm text-gray-700">
                  <p>{data.message}</p>
                  {data.status === "CANCELLED" && <p className="mt-1.5">If money was deducted, contact support with your order ID.</p>}
                </div>
              )}

              {data.status === "PAYMENT_PENDING" && (
                <div className="space-y-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <p className="flex items-center gap-2 font-semibold">
                    <Clock className="h-4 w-4 animate-pulse" aria-hidden />
                    Confirming your payment…
                  </p>
                  <p className="leading-relaxed">This page updates automatically. You can safely keep it open; do not pay again.</p>
                  {pendingLong && (
                    <p className="leading-relaxed">
                      This is taking longer than usual. If money was deducted, please contact support with your order ID:{" "}
                      <span className="font-semibold">{support}</span>
                    </p>
                  )}
                </div>
              )}

              {!isProblem(data.status) && !["DONE", "REFUNDED", "EXPIRED", "CANCELLED", "REFUND_INITIATED"].includes(data.status) && (
                <div className="surface-panel p-5">
                  <Stepper current={currentStep(data.status)} />
                </div>
              )}

              {data.status === "QUEUED" && data.release_code && (
                <div className="pine-surface relative overflow-hidden p-6 text-center">
                  <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-400/25 blur-2xl" />
                  <div className="relative">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">Your kiosk code</p>
                    <p className="mt-3 font-display text-5xl font-bold tracking-[0.18em] text-white tabular" aria-label={`Kiosk code ${data.release_code}`}>
                      {data.release_code}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-brand-100/80">
                      Walk to the kiosk and enter this 6-digit code on the screen to start printing.
                    </p>
                    {data.release_expires_at && (
                      <p className="mt-2 text-xs text-brand-300/70">
                        Code valid until {new Intl.DateTimeFormat("en-IN", { timeStyle: "short" }).format(new Date(data.release_expires_at))}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {data.status === "QUEUED" && !data.release_code && !data.release_verified_at && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Your kiosk code has expired. Please contact support with your order ID:{" "}
                  <span className="font-semibold">{support}</span>.
                </div>
              )}

              {data.queue_position !== null && data.status === "QUEUED" && (
                <p className="rounded-lg border border-brand-100 bg-brand-50 p-4 text-sm text-brand-900">
                  You are position <span className="text-base font-semibold tabular">{data.queue_position}</span> in the queue.
                </p>
              )}

              <dl className="divide-y divide-gray-100 border-t border-gray-100 pt-2 text-sm">
                {data.amount_paise !== null && (
                  <div className="flex justify-between py-3">
                    <dt className="text-gray-500">Amount</dt>
                    <dd className="font-semibold text-ink">{formatRupees(data.amount_paise)}</dd>
                  </div>
                )}
                {data.pages_selected !== null && (
                  <div className="flex justify-between py-3">
                    <dt className="text-gray-500">Pages × copies</dt>
                    <dd className="font-semibold text-ink">
                      {data.pages_selected} × {data.copies ?? 1} {data.color ? "(colour)" : "(B&W)"}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between py-3">
                  <dt className="text-gray-500">Order ID</dt>
                  <dd className="flex items-center gap-2">
                    <span className="selectable font-mono text-xs text-ink">{orderId}</span>
                    <CopyButton value={orderId} label="Copy" />
                  </dd>
                </div>
              </dl>
            </Card>

            {!isTerminal(data.status) && (
              <p className="flex items-center justify-center gap-2 text-xs text-gray-500">
                <RefreshCw className="h-3 w-3 animate-spin" aria-hidden /> Updating every few seconds…
              </p>
            )}
          </>
        )}

        <SiteFooter compact />
      </main>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<PageSpinner label="Loading your order…" />}>
      <OrderView />
    </Suspense>
  );
}
