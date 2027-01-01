"use client";

import { CheckCircle2, Clock, PauseCircle, WifiOff } from "lucide-react";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { CtrlPLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { minutesToWords } from "@/lib/format";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"];

/** Full-screen live kiosk display + numeric-only OTP entry for the touch screen. */
export default function KioskPinPage() {
  const params = useParams<{ kioskId: string }>();
  const kioskId = params?.kioskId ?? "";
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const lastInput = useRef(Date.now());

  const status = useQuery({
    queryKey: ["kiosk-status", kioskId],
    queryFn: () => api.getKioskStatus(kioskId),
    enabled: Boolean(kioskId),
    refetchInterval: 5_000,
    retry: 1,
  });

  const submit = useCallback(
    async (code: string) => {
      if (busy || success || code.length !== 6) return;
      setBusy(true);
      setError(null);
      try {
        await api.verifyKioskRelease(kioskId, code);
        setSuccess(true);
        setPin("");
        status.refetch();
      } catch (e) {
        setError(errorMessage(e));
        setPin("");
        setBusy(false);
      }
    },
    [busy, kioskId, status, success],
  );

  // Auto-reset the success screen so the kiosk is ready for the next customer.
  useEffect(() => {
    if (!success) return;
    const t = window.setTimeout(() => {
      setSuccess(false);
      setError(null);
    }, 10_000);
    return () => window.clearTimeout(t);
  }, [success]);

  // Clear a half-typed PIN after 60 seconds of inactivity.
  useEffect(() => {
    if (!pin) return;
    const t = window.setTimeout(() => {
      setPin("");
      setError(null);
    }, 60_000);
    return () => window.clearTimeout(t);
  }, [pin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9" && pin.length < 6) {
        lastInput.current = Date.now();
        setPin((p) => p + e.key);
      } else if (e.key === "Backspace") {
        lastInput.current = Date.now();
        setPin((p) => p.slice(0, -1));
      } else if (e.key === "Escape") {
        setPin("");
        setError(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pin.length]);

  function press(key: string) {
    if (busy || success) return;
    lastInput.current = Date.now();
    setError(null);
    if (key === "clear") {
      setPin("");
      return;
    }
    if (key === "back") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    setPin((p) => {
      if (p.length >= 6) return p;
      const next = p + key;
      if (next.length === 6) window.setTimeout(() => submit(next), 60);
      return next;
    });
  }

  const s = status.data;
  const offline = s && !s.online;
  const paused = s?.paused;
  const statusText = offline
    ? "Offline"
    : paused
      ? "Paused"
      : s && !s.ready
        ? "Needs attention"
        : s && s.queue_length > 0
          ? `Busy · ${s.queue_length} in queue`
          : "Ready to print";

  return (
    <main
      className="flex h-dvh w-full cursor-none flex-col items-center justify-between overflow-hidden bg-pine-950 px-4 py-3 text-white select-none sm:px-8 sm:py-5"
      onContextMenu={(e) => e.preventDefault()}
      style={{ touchAction: "manipulation" }}
    >
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl" />

      <header className="relative flex w-full max-w-2xl items-center justify-between gap-3">
        <CtrlPLogo href={null} light />
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${offline || paused || (s && !s.ready) ? "bg-clay-400" : "bg-brand-300 animate-pulse-dot"}`}
            aria-hidden
          />
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-brand-100 ring-1 ring-white/15 sm:text-xs">
            {statusText}
          </span>
        </div>
      </header>

      <section className="relative w-full max-w-md text-center">
        {success ? (
          <div className="space-y-3">
            <CheckCircle2 className="mx-auto h-14 w-14 text-brand-300" aria-hidden />
            <h1 className="font-display text-2xl font-bold tracking-[-0.03em] sm:text-3xl">Print released</h1>
            <p className="text-sm text-brand-100/80">
              Your print is starting now. Please collect your pages from the kiosk.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSuccess(false);
                setError(null);
              }}
              className="mt-2"
            >
              Next customer
            </Button>
          </div>
        ) : (
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300 sm:text-[11px]">Step 03 · Release</p>
            <h1 className="mt-1 font-display text-xl font-bold tracking-[-0.03em] sm:text-3xl">Enter your 6-digit code</h1>
            <p className="mt-1 text-xs text-brand-100/70 sm:text-sm">
              Type the code shown on your order page to start printing.
            </p>

            <div className="mt-4 flex justify-center gap-1.5 sm:mt-6 sm:gap-2.5" aria-label={`${pin.length} of 6 digits entered`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className={`flex h-10 w-8 items-center justify-center rounded-xl border font-display text-xl font-bold tabular sm:h-14 sm:w-12 sm:text-2xl ${
                    pin[i]
                      ? "border-brand-400 bg-brand-500/20 text-white"
                      : "border-white/20 bg-white/5 text-brand-200/40"
                  }`}
                >
                  {pin[i] ? "•" : ""}
                </span>
              ))}
            </div>

            <div className="mt-3 min-h-10 space-y-1 sm:mt-4">
              {error && <p role="alert" className="text-xs font-medium text-clay-300 sm:text-sm">{error}</p>}
              {!error && offline && (
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-amber-300 sm:text-sm">
                  <WifiOff className="h-3.5 w-3.5" aria-hidden /> Kiosk offline — please try again shortly.
                </p>
              )}
              {!error && paused && (
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-amber-300 sm:text-sm">
                  <PauseCircle className="h-3.5 w-3.5" aria-hidden /> Kiosk paused for maintenance.
                </p>
              )}
              {!error && !offline && !paused && s && s.queue_length > 0 && (
                <p className="inline-flex items-center justify-center gap-1.5 text-xs text-brand-200/80 sm:text-sm">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {s.queue_length} job{s.queue_length === 1 ? "" : "s"} ahead · est. wait {minutesToWords(s.est_wait_min)}
                </p>
              )}
            </div>
          </>
        )}
      </section>

      <section className="relative w-full max-w-xs sm:max-w-sm">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
          {DIGITS.map((key) => (
            <button
              key={key}
              type="button"
              disabled={busy || success}
              onClick={() => press(key)}
              className={`flex h-11 items-center justify-center rounded-xl font-display text-xl font-semibold transition-transform active:scale-95 disabled:opacity-40 sm:h-16 sm:rounded-2xl sm:text-2xl lg:h-20 ${
                key === "clear" || key === "back"
                  ? "bg-white/10 text-brand-100 ring-1 ring-white/15 hover:bg-white/15"
                  : "bg-white text-pine-950 shadow-card hover:bg-brand-50"
              }`}
              aria-label={key === "back" ? "Delete digit" : key === "clear" ? "Clear code" : key}
            >
              {key === "back" ? "⌫" : key === "clear" ? "Clear" : key}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
