"use client";

import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatBytes, formatDateTime, formatRupees } from "@/lib/format";

export function OrderDrawer({ orderId, onClose }: { orderId: string | null; onClose: () => void }) {
  const detail = useQuery({
    queryKey: ["admin", "order", orderId],
    queryFn: () => api.orderDetail(orderId as string),
    enabled: Boolean(orderId),
  });

  const o = detail.data;

  return (
    <Modal open={Boolean(orderId)} onClose={onClose} title={orderId ? `Order ${orderId}` : "Order"} size="lg">
      {detail.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}
      {detail.isError && <p className="rounded-2xl border border-clay-200 bg-clay-50 p-4 text-sm text-clay-800">{errorMessage(detail.error)}</p>}
      {o && (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={o.status} />
            <Badge tone={o.file_present ? "info" : "neutral"}>{o.file_present ? "File present" : "File deleted"}</Badge>
            {o.paid_at && <Badge tone="success">Paid {formatDateTime(o.paid_at)}</Badge>}
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-gray-200 p-4 sm:grid-cols-3">
            {[
              ["Kiosk", o.kiosk_id],
              ["Amount", formatRupees(o.amount_paise)],
              ["Refunded", formatRupees(o.refunded_paise)],
              ["File", o.filename ?? "—"],
              ["Size", o.file_size ? formatBytes(o.file_size) : "—"],
              ["Pages / selected", `${o.pages ?? "—"} / ${o.pages_selected ?? "—"}`],
              ["Copies", String(o.copies ?? "—")],
              ["Colour", o.color === null ? "—" : o.color ? "Colour" : "B&W"],
              ["Range", o.page_range || "All pages"],
              ["Created", formatDateTime(o.created_at)],
              ["Expires", formatDateTime(o.expires_at)],
              ["File deleted", formatDateTime(o.file_deleted_at)],
              ["Cashfree order", o.cashfree_order_id ?? "—"],
              ["Cashfree payment", o.cashfree_payment_id ?? "—"],
              ["Terms accepted", formatDateTime(o.terms_accepted_at)],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-xs text-gray-500">{k}</dt>
                <dd className="truncate font-medium text-gray-800" title={String(v)}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          {o.failure_reason && (
            <p className="rounded-2xl border border-clay-200 bg-clay-50 p-4 text-clay-900">
              <span className="font-medium">Failure: </span>
              {o.failure_reason}
            </p>
          )}

          <section>
            <h3 className="mb-2 font-semibold">Refunds</h3>
            {o.refunds.length === 0 ? (
              <p className="text-gray-500">No refunds.</p>
            ) : (
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                {o.refunds.map((r) => (
                  <li key={r.id} className="p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">{formatRupees(r.amount_paise)}</span>
                      <Badge tone={r.status === "success" ? "success" : r.status === "failed" ? "danger" : "warning"}>{r.status}</Badge>
                    </div>
                    <p className="mt-1 text-gray-600">{r.reason}</p>
                    <p className="mt-1 font-mono text-xs text-gray-400">
                      {r.refund_id} · {formatDateTime(r.created_at)}
                    </p>
                    {r.error && <p className="text-xs text-red-600">{r.error}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="mb-2 font-semibold">Event timeline</h3>
            {o.events.length === 0 ? (
              <EmptyState title="No events" />
            ) : (
              <ol className="space-y-2 border-l border-gray-200 pl-4">
                {o.events.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-brand-100" aria-hidden />
                    <p className="font-medium text-gray-800">
                      {e.type}
                      {e.from && e.to && (
                        <span className="ml-2 text-xs font-normal text-gray-500">
                          {e.from} → {e.to}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(e.at)} · {e.actor ?? "system"}
                    </p>
                    {e.detail && Object.keys(e.detail).length > 0 && (
                      <pre className="mt-1 overflow-x-auto rounded bg-gray-50 p-2 text-[11px] text-gray-600">
                        {JSON.stringify(e.detail, null, 2)}
                      </pre>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}
