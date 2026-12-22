import Link from "next/link";
import { ScanLine, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col px-5 py-6">
      <header className="mx-auto flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="brand-mark h-9 w-9 text-xs font-bold tracking-tight">CP</span>
          <span className="text-[15px] font-semibold tracking-tight text-pine-900">CtrlP</span>
        </div>
        <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-700">
          Print kiosk
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
        <section className="pine-surface relative overflow-hidden rounded-t-[2.75rem] rounded-b-3xl px-7 pb-8 pt-10 sm:px-9 sm:pt-12">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-400/30 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-12 h-52 w-52 rounded-full bg-brand-500/15 blur-3xl" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-200">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-300 animate-pulse-dot" aria-hidden />
              Print · Pay · Collect
            </span>

            <h1 className="mt-6 text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.04em] text-balance text-white sm:text-[2.5rem]">
              Print, <span className="text-brand-300">beautifully simple.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-gray-300">
              Upload a PDF, pay, and collect your printout at the kiosk.
            </p>

            <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-glow">
                  <ScanLine className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Scan the QR on the machine</p>
                  <p className="mt-1 text-xs leading-relaxed text-gray-300">
                    Every kiosk carries its own QR code. It opens the upload page for that printer.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 flex items-center gap-2.5 px-1 text-xs text-gray-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
          Your file is deleted automatically after printing.
        </div>

        <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <Link href="/terms" className="quiet-link">Terms</Link>
          <Link href="/privacy" className="quiet-link">Privacy</Link>
          <Link href="/refund" className="quiet-link">Refund policy</Link>
          <Link href="/admin" className="quiet-link">Staff</Link>
        </nav>
      </main>
    </div>
  );
}
