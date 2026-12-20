"use client";

import { AlertTriangle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAppConfig } from "@/app/providers";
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
  const token = searchParams.get("token") ?? loadOrderStatus(orderId)?.token ?? "";
  const { supportContact: fallbackSupport } = useAppConfig();
  const online = useOnline();
  const [pendingLong, setPendingLong] = useState(false);

  const order = useQuery({
    queryKey: ["order", orderId, token],
    queryFn: () => api.getOrder(orderId, token),
    enabled: Boolean(orderId && token),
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
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-md items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">PK</span>
            Print Kiosk
          </Link>
          <span className="font-mono text-xs text-gray-500">{orderId}</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md space-y-4 px-4 py-5 pb-16">
        {!online && <ErrorBanner message="You are offline. We will keep trying to reconnect." />}

        {!token && (
          <Card>
            <h1 className="font-semibold">Order link incomplete</h1>
            <p className="mt-1 text-sm text-gray-600">
              We could not find the secure token for this order in this tab. Scan the kiosk QR code again or open the link you
              were given.
            </p>
          </Card>
        )}

        {token && order.isLoading && <PageSpinner label="Loading your order…" />}

        {token && notFound && (
          <Card className="space-y-2">
            <h1 className="font-semibold">Order not found</h1>
            <p className="text-sm text-gray-600">This order does not exist, or the link is no longer valid.</p>
            <p className="text-sm text-gray-600">
              Support: <span className="font-medium">{support}</span>
            </p>
          </Card>
        )}

        {token && order.isError && !notFound && (
          <ErrorBanner message={errorMessage(order.error)} onRetry={() => order.refetch()} />
        )}

        {data && (
          <>
            <Card className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500">Order status</p>
                  <h1 className="mt-0.5 text-xl font-bold">{statusLabel(data.status)}</h1>
                </div>
                <Badge
                  tone={
                    data.status === "DONE"
                      ? "success"
                      : isProblem(data.status)
                        ? "danger"
                        : data.status === "REFUNDED" || data.status === "REFUND_INITIATED"
                          ? "purple"
                          : data.status === "PAYMENT_PENDING"
                            ? "warning"
                            : "info"
                  }
                >
                  {data.status.replaceAll("_", " ")}
                </Badge>
              </div>

              {data.status === "DONE" && (
                <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-3 text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                  <div>
                    <p className="font-medium">Your pages are ready</p>
                    <p className="text-sm">Please collect them from the kiosk.</p>
                  </div>
                </div>
              )}

              {isProblem(data.status) && (
                <div className="space-y-3 rounded-lg bg-red-50 p-3 text-red-900">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                    <p className="text-sm font-medium">{PROBLEM_MESSAGE}</p>
                  </div>
                  <p className="text-sm">
                    Support: <span className="font-medium">{support}</span>
                  </p>
                  <CopyButton value={orderId} label="Copy order ID" />
                </div>
              )}

              {(data.status === "REFUND_INITIATED" || data.status === "REFUNDED") && (
                <div className="rounded-lg bg-violet-50 p-3 text-sm text-violet-900">
                  <p className="font-medium">{data.message}</p>
                  {data.refund_status && <p className="mt-1">Refund status: {data.refund_status}</p>}
                  <p className="mt-1">Refunds go back to the original payment method and can take several business days.</p>
                </div>
              )}

              {(data.status === "EXPIRED" || data.status === "CANCELLED") && (
                <div className="rounded-lg bg-gray-100 p-3 text-sm text-gray-700">
                  <p>{data.message}</p>
                  {data.status === "CANCELLED" && <p className="mt-1">If money was deducted, contact support with your order ID.</p>}
                </div>
              )}

              {data.status === "PAYMENT_PENDING" && (
                <div className="space-y-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <p className="flex items-center gap-2 font-medium">
                    <Clock className="h-4 w-4 animate-pulse" aria-hidden />
                    Confirming your payment…
                  </p>
                  <p>This page updates automatically. You can safely keep it open; do not pay again.</p>
                  {pendingLong && (
                    <p>
                      This is taking longer than usual. If money was deducted, please contact support with your order ID:{" "}
                      <span className="font-medium">{support}</span>
                    </p>
                  )}
                </div>
              )}

              {!isProblem(data.status) && !["DONE", "REFUNDED", "EXPIRED", "CANCELLED", "REFUND_INITIATED"].includes(data.status) && (
                <Stepper current={currentStep(data.status)} />
              )}

              {data.queue_position !== null && data.status === "QUEUED" && (
                <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
                  You are position <span className="font-semibold">{data.queue_position}</span> in the queue.
                </p>
              )}

              <dl className="divide-y divide-gray-100 border-t border-gray-100 pt-2 text-sm">
                {data.amount_paise !== null && (
                  <div className="flex justify-between py-2">
                    <dt className="text-gray-500">Amount</dt>
                    <dd className="font-medium">{formatRupees(data.amount_paise)}</dd>
                  </div>
                )}
                {data.pages_selected !== null && (
                  <div className="flex justify-between py-2">
                    <dt className="text-gray-500">Pages × copies</dt>
                    <dd className="font-medium">
                      {data.pages_selected} × {data.copies ?? 1} {data.color ? "(colour)" : "(B&W)"}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between py-2">
                  <dt className="text-gray-500">Order ID</dt>
                  <dd className="flex items-center gap-2">
                    <span className="font-mono text-xs">{orderId}</span>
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

        <nav className="flex justify-center gap-4 pt-4 text-xs text-gray-500">
          <Link href="/terms" className="underline">Terms</Link>
          <Link href="/privacy" className="underline">Privacy</Link>
          <Link href="/refund" className="underline">Refund policy</Link>
        </nav>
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
