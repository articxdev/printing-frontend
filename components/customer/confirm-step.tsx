"use client";

import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAppConfig } from "@/app/providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";
import { openCashfreeCheckout } from "@/lib/cashfree";
import { errorMessage } from "@/lib/errors";
import { formatRupees } from "@/lib/format";
import { cashfreeModeFromEnv, modeMatches, modeMismatchMessage } from "@/lib/mode";
import { canStartPayment } from "@/lib/payment";
import type { QuoteSummary } from "./options-step";
import { PaymentHint } from "./payment-hint";

export function ConfirmStep({
  order,
  quote,
  filename,
  pages,
  onBack,
}: {
  order: { orderId: string; token: string };
  quote: QuoteSummary;
  filename: string;
  pages: number;
  onBack: () => void;
}) {
  const router = useRouter();
  const { paymentMode, isLoading: configLoading } = useAppConfig();
  const envMode = cashfreeModeFromEnv();
  const matches = paymentMode ? modeMatches(paymentMode, envMode) : false;
  const [terms, setTerms] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const payEnabled = canStartPayment({
    termsAccepted: terms,
    modeMatches: matches,
    configReady: Boolean(paymentMode) && !configLoading,
    busy: paying,
  });

  async function pay() {
    if (!payEnabled) return;
    setPaying(true);
    setError(null);
    try {
      // Always request a fresh session: Cashfree sessions are single-use.
      const { payment_session_id } = await api.pay(order.orderId, order.token);
      await openCashfreeCheckout(payment_session_id, envMode);
      // Never trust the client-side result: the order page confirms with the server.
      router.push(`/order/${order.orderId}?token=${encodeURIComponent(order.token)}`);
    } catch (e) {
      setError(errorMessage(e));
      setPaying(false);
      return;
    }
    setPaying(false);
  }

  return (
    <Card className="animate-fade-up space-y-6">
      <div className="border-b border-gray-200/80 pb-5">
        <p className="eyebrow">03 / Payment</p>
        <h2 className="mt-1.5 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-pine-900">Review and pay</h2>
        <p className="mt-1.5 text-sm text-gray-600">Check the details before paying.</p>
      </div>

      <dl className="divide-y divide-gray-200 border-y border-gray-200 text-sm">
        {[
          ["File", filename],
          ["Pages in file", String(pages)],
          ["Pages selected", String(quote.pagesSelected)],
          ["Copies", String(quote.copies)],
          ["Colour", quote.color ? "Colour" : "Black & white"],
          ["Page range", quote.pageRange || "All pages"],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 bg-white px-4 py-3">
            <dt className="text-gray-500">{label}</dt>
            <dd className="max-w-[60%] truncate text-right font-semibold text-ink">{value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 bg-pine-900 px-4 py-4 text-white">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">Amount to pay</dt>
          <dd className="text-2xl font-semibold tabular tracking-[-0.04em]">{formatRupees(quote.amountPaise)}</dd>
        </div>
      </dl>

      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          type="checkbox"
          checked={terms}
          onChange={(e) => setTerms(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded-md border-gray-300 accent-brand-700"
        />
        <span className="text-gray-700">
          I agree to the{" "}
          <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4">Terms</a>,{" "}
          <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4">Privacy</a> and{" "}
          <a href="/refund" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4">Refund policy</a>.
        </span>
      </label>

      <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/70 px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 ring-1 ring-brand-100">
          <ShieldCheck className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold text-brand-950">Secured by Cashfree Payments</p>
          <p className="text-xs text-brand-800">UPI, cards &amp; netbanking · encrypted checkout · no card details stored by CtrlP</p>
        </div>
      </div>

      <PaymentHint />

      {paymentMode && !matches && (
        <p role="alert" className="rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
          {modeMismatchMessage(paymentMode, envMode)}
        </p>
      )}
      {error && (
        <div role="alert" className="space-y-1.5 rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
          <p className="font-semibold">{error}</p>
          <p className="text-xs text-clay-700">
            No money was charged for an unconfirmed attempt. Tap Pay again to open a fresh Cashfree session.
          </p>
        </div>
      )}

      <div className="sticky bottom-3 z-20 -mx-1 rounded-lg border border-gray-300 bg-sheet/90 p-2 shadow-lift backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button variant="secondary" size="lg" onClick={onBack} disabled={paying} className="sm:flex-1">
            Back
          </Button>
          <Button
            size="lg"
            onClick={pay}
            loading={paying}
            disabled={!payEnabled}
            className="sm:flex-[2]"
          >
            <LockKeyhole className="h-4 w-4" aria-hidden />
            {paying ? "Opening Cashfree…" : quote.amountPaise >= 0 ? `Pay ${formatRupees(quote.amountPaise)}` : "Pay"}
          </Button>
        </div>
      </div>
      <p className="text-center text-xs leading-relaxed text-gray-500">
        Your browser opens Cashfree&apos;s secure checkout. Always confirm the final status on the next page — never by the popup alone.
      </p>
    </Card>
  );
}
