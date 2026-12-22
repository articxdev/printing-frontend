"use client";

import { Check } from "lucide-react";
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

const FLOW_STEPS: { key: Step; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "options", label: "Options" },
  { key: "confirm", label: "Payment" },
];

export default function KioskPage() {
  const params = useParams<{ kioskId: string }>();
  const kioskId = params?.kioskId ?? "";
  const { supportContact } = useAppConfig();

  const [order, setOrder] = useState<UploadedOrder | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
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
    setPdfFile(null);
    setQuote(null);
    setStep("upload");
    setNeedAccess(false);
  }

  const ready = status.data?.ready ?? false;
  const stepIndex = FLOW_STEPS.findIndex((s) => s.key === step);

  return (
    <div className="min-h-dvh">
      <TestModeBanner />
      <header className="glass-header sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-md items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="brand-mark h-9 w-9 text-xs font-bold tracking-tight">CP</span>
            <span className="text-[15px] font-semibold tracking-tight text-pine-900">CtrlP</span>
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-4 w-px bg-gray-300" aria-hidden />
            <span className="max-w-[42vw] truncate text-xs font-medium text-gray-600">{status.data?.name ?? "Kiosk"}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md animate-fade-up space-y-5 px-5 py-7 pb-24 sm:px-4">
        <KioskStatusBanner status={status.data} loading={status.isLoading} error={status.isError ? "Could not load kiosk status." : null} />

        {ready && !needAccess && (
          <ol aria-label="Your progress" className="flex items-center gap-3">
            {FLOW_STEPS.map((s, i) => {
              const done = i < stepIndex;
              const current = i === stepIndex;
              return (
                <li key={s.key} aria-current={current ? "step" : undefined} className="flex flex-1 items-center gap-2">
                  <span
                    className={
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular transition-colors " +
                      (done
                        ? "bg-brand-600 text-white"
                        : current
                          ? "bg-pine-900 text-brand-300 ring-4 ring-brand-100"
                          : "bg-gray-200/80 text-gray-500")
                    }
                    aria-hidden
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className={"text-xs font-semibold " + (current ? "text-pine-900" : done ? "text-brand-800" : "text-gray-400")}>{s.label}</span>
                  {i < FLOW_STEPS.length - 1 && (
                    <span className={"mx-1 h-0.5 flex-1 rounded-full transition-colors " + (done ? "bg-brand-500" : "bg-gray-200")} aria-hidden />
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {!ready && !status.isLoading && (
          <p className="rounded-lg border border-gray-200 bg-sheet p-4 text-sm text-gray-600">
            Ordering is unavailable right now. Support: <span className="font-semibold text-ink">{supportContact}</span>
          </p>
        )}

        {ready && needAccess && <AccessGate onUnlocked={() => setNeedAccess(false)} />}

        {ready && !needAccess && step === "upload" && (
          <UploadStep
            kioskId={kioskId}
            onReady={(o, file) => {
              setPdfFile(file);
              setOrder(o);
              setStep("options");
            }}
            onAccessRequired={() => setNeedAccess(true)}
          />
        )}

        {ready && !needAccess && step === "options" && order && (
          <OptionsStep
            order={order}
            file={pdfFile}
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
          <button type="button" onClick={startOver} className="quiet-link mx-auto block text-xs">
            Start over with a different file
          </button>
        )}

        {needAccess && (
          <button type="button" onClick={() => setNeedAccess(false)} className="quiet-link mx-auto block text-xs">
            I already unlocked this device
          </button>
        )}

        <nav className="flex justify-center gap-5 pt-6 text-xs">
          <Link href="/terms" className="quiet-link">Terms</Link>
          <Link href="/privacy" className="quiet-link">Privacy</Link>
          <Link href="/refund" className="quiet-link">Refund policy</Link>
        </nav>
      </main>
    </div>
  );
}
