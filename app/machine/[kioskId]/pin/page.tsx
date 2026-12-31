"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { CtrlPLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"];

/** Full-screen numeric-keypad-only PIN entry for the kiosk touch display. */
export default function KioskPinPage() {
  const params = useParams<{ kioskId: string }>();
  const kioskId = params?.kioskId ?? "";
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const status = useQuery({
    queryKey: ["kiosk-status", kioskId],
    queryFn: () => api.getKioskStatus(kioskId),
    enabled: Boolean(kioskId),
    refetchInterval: 10_000,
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
      } catch (e) {
        setError(errorMessage(e));
        setPin("");
        setBusy(false);
      }
    },
    [busy, kioskId, success],
  );

  // Hardware keyboard support (digits, Backspace, Enter) for testing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9" && pin.length < 6) setPin((p) => p + e.key);
      else if (e.key === "Backspace") setPin((p) => p.slice(0, -1));
      else if (e.key === "Escape") {
        setPin("");
        setError(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pin.length]);

  function press(key: string) {
    if (busy || success) return;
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
      if (next.length === 6) window.setTimeout(() => submit(next), 80);
      return next;
    });
  }

  const ready = status.data?.ready ?? false;

  return (
    <main
      className="flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-pine-950 px-4 py-5 text-white select-none"
      onContextMenu={(e) => e.preventDefault()}
      style={{ touchAction: "manipulation" }}
    >
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-400/20 blur-3xl" />

      <header className="relative flex w-full max-w-md items-center justify-between">
        <CtrlPLogo href={null} light />
        <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-brand-100 ring-1 ring-white/15">
          {status.data?.name ?? kioskId}
        </span>
      </header>

      <section className="relative w-full max-w-md text-center">
        {success ? (
          <div className="space-y-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-500/20 text-4xl text-brand-300 ring-2 ring-brand-400/40">✓</div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.03em]">Print released</h1>
            <p className="text-sm leading-relaxed text-brand-100/80">Your print is starting now. Please collect your pages when printing finishes.</p>
            <Button variant="secondary" size="lg" onClick={() => { setSuccess(false); setError(null); }} className="mt-4">
              Next customer
            </Button>
          </div>
        ) : (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">Step 03 · Release</p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.03em] sm:text-3xl">Enter your 6-digit code</h1>
            <p className="mt-2 text-sm text-brand-100/70">
              Type the code shown on your order page to start printing.
            </p>

            <div className="mt-7 flex justify-center gap-2.5 sm:gap-3" aria-label={`${pin.length} of 6 digits entered`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className={`flex h-12 w-10 items-center justify-center rounded-xl border font-display text-2xl font-bold tabular sm:h-14 sm:w-12 ${
                    pin[i]
                      ? "border-brand-400 bg-brand-500/20 text-white"
                      : "border-white/20 bg-white/5 text-brand-200/40"
                  }`}
                >
                  {pin[i] ? "•" : ""}
                </span>
              ))}
            </div>

            <div className="mt-4 min-h-6">
              {error && <p role="alert" className="text-sm font-medium text-clay-300">{error}</p>}
              {!error && !ready && (
                <p className="text-sm font-medium text-amber-300">This kiosk is offline. Please try again shortly.</p>
              )}
            </div>
          </>
        )}
      </section>

      <section className="relative w-full max-w-sm">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {DIGITS.map((key) => (
            <button
              key={key}
              type="button"
              disabled={busy || success}
              onClick={() => press(key)}
              className={`flex h-16 items-center justify-center rounded-2xl font-display text-2xl font-semibold transition-transform active:scale-95 disabled:opacity-40 sm:h-20 ${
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
