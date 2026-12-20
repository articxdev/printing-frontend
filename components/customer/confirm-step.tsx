"use client";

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
      <div>
        <p className="eyebrow">Almost done</p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">Review and pay</h2>
        <p className="mt-1.5 text-sm text-gray-600">Check the details before paying.</p>
      </div>

      <dl className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 text-sm">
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
        <div className="flex items-baseline justify-between gap-4 bg-brand-50 px-4 py-4">
          <dt className="font-semibold text-brand-900">Amount to pay</dt>
          <dd className="font-display text-2xl font-semibold text-brand-900">{formatRupees(quote.amountPaise)}</dd>
        </div>
      </dl>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-gray-50/70 p-4 text-sm leading-relaxed">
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

      <PaymentHint />

      {paymentMode && !matches && (
        <p role="alert" className="rounded-2xl border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
          {modeMismatchMessage(paymentMode, envMode)}
        </p>
      )}
      {error && <p role="alert" className="rounded-2xl border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">{error}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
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
          {quote.amountPaise >= 0 ? `Pay ${formatRupees(quote.amountPaise)}` : "Pay"}
        </Button>
      </div>
      <p className="text-center text-xs leading-relaxed text-gray-500">Payment opens in a secure Cashfree window. Your order page updates automatically.</p>
    </Card>
  );
}
