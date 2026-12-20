"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatRupees, parseRupeesToPaise } from "@/lib/format";
import type { RefundResponse } from "@/lib/types";

export function RefundDialog({
  orderId,
  open,
  onClose,
  onDone,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
  onDone?: () => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const detail = useQuery({
    queryKey: ["admin", "order", orderId],
    queryFn: () => api.orderDetail(orderId),
    enabled: open,
  });

  const [mode, setMode] = useState<"full" | "partial">("full");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<RefundResponse | null>(null);

  useEffect(() => {
    if (open) {
      setMode("full");
      setAmount("");
      setReason("");
      setConfirming(false);
      setResult(null);
    }
  }, [open, orderId]);

  const refunded = detail.data?.refunded_paise ?? 0;
  const paid = detail.data?.amount_paise ?? 0;
  const remaining = Math.max(0, paid - refunded);
  const amountPaise = mode === "full" ? remaining : parseRupeesToPaise(amount);
  const amountError =
    amountPaise === null
      ? "Enter a valid amount in rupees."
      : amountPaise <= 0
        ? "The amount must be more than zero."
        : amountPaise > remaining
          ? `You can refund at most ${formatRupees(remaining)}.`
          : null;
  const reasonError = reason.trim().length < 3 ? "A reason is required (at least 3 characters)." : null;
  const canSubmit = !amountError && !reasonError && remaining > 0;

  const mutation = useMutation({
    mutationFn: () => api.refundOrder(orderId, { reason: reason.trim(), ...(mode === "partial" && amountPaise ? { amount_paise: amountPaise } : {}) }),
    onSuccess: (res) => {
      setResult(res);
      setConfirming(false);
      toast(res.message, "success");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      onDone?.();
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  return (
    <Modal
      open={open}
      onClose={mutation.isPending ? () => {} : onClose}
      title={result ? "Refund submitted" : confirming ? "Confirm refund" : "Refund order"}
      description={orderId}
      size="sm"
    >
      {detail.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : detail.isError ? (
        <p className="rounded-2xl border border-clay-200 bg-clay-50 p-4 text-sm text-clay-800">{errorMessage(detail.error)}</p>
      ) : result ? (
        <div className="space-y-3 text-sm">
          <p className="rounded-2xl border border-brand-200 bg-brand-50 p-4 text-brand-900">{result.message}</p>
          <dl className="space-y-1">
            <div className="flex justify-between">
              <dt className="text-gray-500">Refund amount</dt>
              <dd className="font-medium">{formatRupees(result.refund.amount_paise)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Refund status</dt>
              <dd>
                <Badge tone={result.refund.status === "success" ? "success" : result.refund.status === "failed" ? "danger" : "warning"}>
                  {result.refund.status}
                </Badge>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Order status</dt>
              <dd className="font-medium">{result.order_status}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Refund ID</dt>
              <dd className="font-mono text-xs">{result.refund.refund_id}</dd>
            </div>
          </dl>
          <p className="text-xs text-gray-500">
            The final status is confirmed by Cashfree and the reconcile job. Check the order timeline for updates.
          </p>
          <Button onClick={onClose} fullWidth>
            Close
          </Button>
        </div>
      ) : confirming ? (
        <div className="space-y-4 text-sm">
          <p className="rounded-2xl border border-clay-200 bg-clay-50 p-4 text-clay-900">
            This will refund <strong>{formatRupees(amountPaise ?? 0)}</strong> to the customer&apos;s original payment method. This
            cannot be undone.
          </p>
          <dl className="space-y-1">
            <div className="flex justify-between">
              <dt className="text-gray-500">Order</dt>
              <dd className="font-mono text-xs">{orderId}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Reason</dt>
              <dd className="max-w-[65%] text-right">{reason.trim()}</dd>
            </div>
          </dl>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={mutation.isPending} className="flex-1">
              Back
            </Button>
            <Button variant="danger" onClick={() => mutation.mutate()} loading={mutation.isPending} className="flex-[2]">
              Confirm refund
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <dl className="grid grid-cols-3 gap-3 rounded-2xl border border-gray-200 p-4 text-sm">
            <div>
              <dt className="text-xs text-gray-500">Paid</dt>
              <dd className="font-semibold">{formatRupees(paid)}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Already refunded</dt>
              <dd className="font-semibold">{formatRupees(refunded)}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Refundable</dt>
              <dd className="font-semibold">{formatRupees(remaining)}</dd>
            </div>
          </dl>

          {remaining <= 0 ? (
            <p className="rounded-lg bg-gray-100 p-3 text-sm text-gray-700">This order has already been fully refunded.</p>
          ) : (
            <>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-gray-800">Amount</legend>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("full")}
                    aria-pressed={mode === "full"}
                    className={`tap-target flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${mode === "full" ? "border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-100" : "border-gray-200 bg-white hover:bg-brand-50/50"}`}
                  >
                    Full ({formatRupees(remaining)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("partial")}
                    aria-pressed={mode === "partial"}
                    className={`tap-target flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${mode === "partial" ? "border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-100" : "border-gray-200 bg-white hover:bg-brand-50/50"}`}
                  >
                    Partial
                  </button>
                </div>
                {mode === "partial" && (
                  <Field label="Amount (₹)" htmlFor="refund-amount" error={amount ? amountError : null}>
                    <Input
                      id="refund-amount"
                      inputMode="decimal"
                      placeholder="e.g. 20"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </Field>
                )}
              </fieldset>

              <Field label="Reason" htmlFor="refund-reason" required error={reason.length > 0 ? reasonError : null}>
                <Textarea
                  id="refund-reason"
                  placeholder="Why is this being refunded? (visible in the audit trail)"
                  value={reason}
                  maxLength={300}
                  onChange={(e) => setReason(e.target.value)}
                />
              </Field>

              <Button variant="danger" fullWidth disabled={!canSubmit} onClick={() => setConfirming(true)}>
                Review refund
              </Button>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
