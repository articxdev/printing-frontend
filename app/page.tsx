import Link from "next/link";
import { Leaf, Printer, ScanLine, ShieldCheck, Upload, Wallet } from "lucide-react";

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-12">
      {/* Soft, slow-moving organic fields behind the content. */}
      <div aria-hidden className="organic-field -right-24 -top-28 h-80 w-80 bg-brand-200/70" />
      <div aria-hidden className="organic-field -bottom-24 -left-24 h-96 w-96 bg-brand-100" />

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-8 flex items-center gap-3">
          <span className="brand-mark flex h-11 w-11 text-sm font-bold tracking-tight">PK</span>
          <div>
            <p className="font-display text-lg font-semibold leading-tight tracking-tight text-ink">Print Kiosk</p>
            <p className="eyebrow mt-1">Print · Pay · Collect</p>
          </div>
          <Leaf className="ml-auto h-5 w-5 text-brand-400" aria-hidden />
        </div>

        <div className="surface-card overflow-hidden p-8">
          <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
            <Printer className="h-7 w-7" aria-hidden />
          </div>

          <h1 className="font-display text-[2rem] font-semibold leading-[1.1] tracking-tight text-balance text-ink">
            Printing, <span className="text-brand-700">made simple.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Upload a PDF, pay, and collect your printout. Scan the QR code on a kiosk to start.
          </p>

          <div className="surface-panel mt-7 p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-soft">
                <ScanLine className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-semibold text-brand-950">Opening this on a kiosk?</p>
                <p className="mt-1 text-sm leading-relaxed text-brand-800">
                  Scan the QR code stuck on the kiosk. It opens the upload page for that printer.
                </p>
              </div>
            </div>
          </div>

          <ol className="mt-8 grid grid-cols-3 gap-2 text-center" aria-label="How it works">
            {[
              { icon: Upload, label: "Upload" },
              { icon: Wallet, label: "Pay" },
              { icon: Printer, label: "Collect" },
            ].map((s) => (
              <li key={s.label} className="flex flex-col items-center gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                  <s.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-xs font-semibold text-brand-900">{s.label}</span>
              </li>
            ))}
          </ol>

          <div className="mt-7 flex items-center gap-2 border-t border-gray-100 pt-5 text-xs text-gray-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
            Your file is deleted automatically after printing.
          </div>
        </div>

        <nav className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs">
          <Link href="/terms" className="quiet-link">Terms</Link>
          <Link href="/privacy" className="quiet-link">Privacy</Link>
          <Link href="/refund" className="quiet-link">Refund policy</Link>
          <Link href="/admin" className="quiet-link">Staff</Link>
        </nav>
      </div>
    </main>
  );
}
