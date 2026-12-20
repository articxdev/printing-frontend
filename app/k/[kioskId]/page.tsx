"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAppConfig } from "@/app/providers";
import { AccessGate } from "@/components/customer/access-gate";
import { ConfirmStep } from "@/components/customer/confirm-step";
import { KioskStatusBanner } from "@/components/customer/kiosk-status-banner";
import { OptionsStep, type QuoteSummary } from "@/components/customer/options-step";
import { UploadStep, type UploadedOrder } from "@/components/customer/upload-step";
import { TestModeBanner } from "@/components/ui/test-mode-banner";
import { api } from "@/lib/api";
import { orderSession } from "@/lib/session";

type Step = "upload" | "options" | "confirm";

export default function KioskPage() {
  const params = useParams<{ kioskId: string }>();
  const kioskId = params?.kioskId ?? "";
  const { supportContact } = useAppConfig();

  const [order, setOrder] = useState<UploadedOrder | null>(null);
  const [quote, setQuote] = useState<QuoteSummary | null>(null);
  const [step, setStep] = useState<Step>("upload");
  const [needAccess, setNeedAccess] = useState(false);
  const [restored, setRestored] = useState(false);

  const status = useQuery({
    queryKey: ["kiosk-status", kioskId],
    queryFn: () => api.getKioskStatus(kioskId),
    enabled: Boolean(kioskId),
    refetchInterval: 15_000,
    retry: 1,
  });

  // Resume a flow after a refresh or a reopened tab. We resume at the options
  // step (not the payment step) so the quote is always fetched fresh: the
  // backend recomputes the price when paying, so a stale amount must never be
  // shown as final.
  useEffect(() => {
    if (!kioskId) return;
    const saved = orderSession.load(kioskId);
    if (saved && saved.pages && saved.pages > 0) {
      setOrder({ orderId: saved.orderId, token: saved.token, filename: saved.filename ?? "Your document", pages: saved.pages });
      setStep("options");
    }
    setRestored(true);
  }, [kioskId]);

  useEffect(() => {
    if (!restored || !order) return;
    orderSession.save(kioskId, {
      orderId: order.orderId,
      token: order.token,
      filename: order.filename,
      pages: order.pages,
      ...(quote
        ? {
            copies: quote.copies,
            color: quote.color,
            pageRange: quote.pageRange,
            pagesSelected: quote.pagesSelected,
            amountPaise: quote.amountPaise,
          }
        : {}),
    });
  }, [restored, kioskId, order, quote]);

  function startOver() {
    orderSession.clear(kioskId);
    setOrder(null);
    setQuote(null);
    setStep("upload");
    setNeedAccess(false);
  }

  const ready = status.data?.ready ?? false;

  return (
    <div className="min-h-dvh">
      <TestModeBanner />
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-md items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">PK</span>
            Print Kiosk
          </Link>
          <span className="text-xs text-gray-500">{status.data?.name ?? "Kiosk"}</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md space-y-4 px-4 py-5 pb-16">
        <KioskStatusBanner status={status.data} loading={status.isLoading} error={status.isError ? "Could not load kiosk status." : null} />

        {!ready && !status.isLoading && (
          <p className="rounded-lg border border-gray-200 bg-white p-3 text-center text-sm text-gray-600">
            Ordering is unavailable right now. Support: <span className="font-medium">{supportContact}</span>
          </p>
        )}

        {ready && needAccess && <AccessGate onUnlocked={() => setNeedAccess(false)} />}

        {ready && !needAccess && step === "upload" && (
          <UploadStep
            kioskId={kioskId}
            onReady={(o) => {
              setOrder(o);
              setStep("options");
            }}
            onAccessRequired={() => setNeedAccess(true)}
          />
        )}

        {ready && !needAccess && step === "options" && order && (
          <OptionsStep
            order={order}
            initial={quote ?? undefined}
            onContinue={(q) => {
              setQuote(q);
              setStep("confirm");
            }}
          />
        )}

        {ready && !needAccess && step === "confirm" && order && quote && (
          <ConfirmStep
            order={order}
            quote={quote}
            filename={order.filename}
            pages={order.pages}
            onBack={() => setStep("options")}
          />
        )}

        {ready && !needAccess && order && (
          <button type="button" onClick={startOver} className="mx-auto block text-xs text-gray-500 underline">
            Start over with a different file
          </button>
        )}

        {needAccess && (
          <button type="button" onClick={() => setNeedAccess(false)} className="mx-auto block text-xs text-gray-500 underline">
            I already unlocked this device
          </button>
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
