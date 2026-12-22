"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { OrderDrawer } from "@/components/admin/order-drawer";
import { RefundDialog } from "@/components/admin/refund-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatRupees, timeAgo } from "@/lib/format";
import type { AttentionItem } from "@/lib/types";

const REASONS: Record<string, string> = {
  printer_failed: "Printer failed",
  stale_unprinted: "Paid but not printed (stale)",
  duplicate_payment: "Duplicate payment",
  amount_mismatch: "Paid amount mismatch",
  paid_for_closed_order: "Paid after expiry/cancel",
};

export function NeedsAttention() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [refundId, setRefundId] = useState<string | null>(null);
  const [viewId, setViewId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ action: "retry" | "cancel"; item: AttentionItem } | null>(null);

  const attention = useQuery({
    queryKey: ["admin", "needs-attention"],
    queryFn: api.needsAttention,
    refetchInterval: 20_000,
  });

  const action = useMutation({
    mutationFn: async () => {
      if (!confirm) return null;
      return confirm.action === "retry" ? api.retryOrder(confirm.item.id) : api.cancelOrder(confirm.item.id);
    },
    onSuccess: () => {
      toast(confirm?.action === "retry" ? "Order re-queued for printing." : "Order cancelled.", "success");
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  const items = attention.data?.items ?? [];

  return (
    <section aria-labelledby="attention-title" className="rounded-3xl border border-clay-200 bg-clay-50/50 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="attention-title" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-clay-900">
          <AlertTriangle className="h-5 w-5 text-clay-600" aria-hidden />
          Needs attention
          {items.length > 0 && <Badge tone="warning">{items.length}</Badge>}
        </h2>
        <span className="text-xs text-clay-700">Refreshes every 20s</span>
      </div>

      {attention.isLoading && (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      )}

      {attention.isError && (
        <div className="flex items-center justify-between rounded-2xl bg-white p-4 text-sm text-clay-700">
          Could not load the attention list.
          <Button size="sm" variant="secondary" onClick={() => attention.refetch()}>
            Retry
          </Button>
        </div>
      )}

      {!attention.isLoading && !attention.isError && items.length === 0 && (
        <p className="flex items-center gap-2 rounded-2xl bg-white p-4 text-sm font-medium text-brand-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden /> Nothing needs attention right now.
        </p>
      )}

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl border border-clay-100 bg-white p-4 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="selectable font-mono text-sm font-semibold">{item.id}</span>
                  <StatusBadge status={item.status} />
                  <Badge tone="warning">{REASONS[item.reason] ?? item.reason}</Badge>
                </div>
                <p className="mt-1 text-xs text-gray-600">
                  {item.kiosk_id} · {formatRupees(item.amount_paise)} · paid{" "}
                  {item.minutes_since_payment !== null ? `${item.minutes_since_payment} min ago` : timeAgo(item.paid_at)}
                </p>
                {item.failure_reason && (
                  <p className="mt-1 line-clamp-2 text-xs text-clay-700" title={item.failure_reason}>
                    {item.failure_reason}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => setViewId(item.id)}>
                  View
                </Button>
                <Button size="sm" variant="danger" disabled={!item.can_refund} title={item.can_refund ? undefined : "Only paid orders can be refunded"} onClick={() => setRefundId(item.id)}>
                  Refund
                </Button>
                <Button size="sm" variant="success" disabled={!item.can_retry} title={item.can_retry ? undefined : "The file is gone or the order cannot be retried"} onClick={() => setConfirm({ action: "retry", item })}>
                  Retry
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm({ action: "cancel", item })}>
                  Cancel
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {refundId && <RefundDialog orderId={refundId} open onClose={() => setRefundId(null)} />}
      <OrderDrawer orderId={viewId} onClose={() => setViewId(null)} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.action === "retry" ? "Retry this print?" : "Cancel this order?"}
        description={
          confirm?.action === "retry"
            ? `Order ${confirm?.item.id} will be put back in the print queue. Only do this once the printer is healthy.`
            : `Order ${confirm?.item.id} will be cancelled and its file deleted. If the customer paid, refund it separately.`
        }
        confirmLabel={confirm?.action === "retry" ? "Retry print" : "Cancel order"}
        tone={confirm?.action === "retry" ? "success" : "danger"}
        loading={action.isPending}
        onConfirm={() => action.mutate()}
        onClose={() => setConfirm(null)}
      />
    </section>
  );
}
