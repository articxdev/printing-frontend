import Link from "next/link";
import { ArrowRight, CheckCircle2, FileUp, LockKeyhole, Printer, ScanLine, ShieldCheck, Wallet } from "lucide-react";

const STEPS = [
  {
    icon: FileUp,
    number: "01",
    title: "Upload your PDF",
    text: "Scan the QR on the kiosk, choose a PDF up to 20 MB and preview it before you pay.",
  },
  {
    icon: Wallet,
    number: "02",
    title: "Pick options & pay",
    text: "Copies, colour or black & white, and custom page ranges. See the exact price before checkout.",
  },
  {
    icon: Printer,
    number: "03",
    title: "Collect your pages",
    text: "Track your order live from payment to printing, then pick up your printout at the kiosk.",
  },
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden px-4 pb-12 pt-5 sm:px-6 sm:pt-8">
      <div aria-hidden className="grid-field pointer-events-none absolute inset-x-0 top-0 h-[520px]" />

      <div className="relative mx-auto max-w-4xl">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-display font-semibold tracking-tight text-ink">
            <span className="brand-mark flex h-9 w-9 text-xs font-bold">CP</span>
            <span className="text-lg">CtrlP</span>
          </Link>
          <Link href="/admin" className="quiet-link text-xs font-medium">
            Staff sign in
          </Link>
        </header>

        <section className="pine-surface relative mt-8 overflow-hidden px-6 py-10 sm:px-12 sm:py-14">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-brand-400/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand-600/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />

          <div className="relative max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-300">Print · Pay · Collect</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl">
              Your pages, <span className="text-brand-300">ready in minutes.</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-brand-100/80 sm:text-base">
              Walk up to a CtrlP kiosk, scan the QR code, upload a PDF and pay securely. No apps, no accounts — just print and go.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-inset ring-white/20">
                <ScanLine className="h-4 w-4 text-brand-300" aria-hidden />
                Scan a kiosk QR to begin
              </span>
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs text-brand-100/70">
                <LockKeyhole className="h-3.5 w-3.5" aria-hidden />
                Private &amp; deleted after printing
              </span>
            </div>
          </div>

          <div className="relative mt-10 grid grid-cols-3 gap-2 border-t border-white/10 pt-6 text-center sm:gap-6">
            {[
              ["20 MB", "Max PDF size"],
              ["100", "Max pages"],
              ["Live", "Order tracking"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-xl font-bold tracking-[-0.03em] text-white tabular sm:text-2xl">{value}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-brand-200/70 sm:text-xs">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12" aria-labelledby="how-title">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Simple by design</p>
              <h2 id="how-title" className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-pine-900 sm:text-3xl">
                Three steps from file to printout
              </h2>
            </div>
            <span className="hidden text-xs text-gray-500 sm:block">No sign-up required</span>
          </div>

          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.number} className="surface-card group relative overflow-hidden p-6 transition-transform hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    <s.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="tabular text-xs font-semibold tracking-[0.16em] text-gray-400">{s.number}</span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold tracking-[-0.02em] text-pine-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="surface-panel flex items-start gap-3 p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
            <div>
              <p className="font-display text-sm font-semibold text-brand-950">Your file stays private</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-800">
                Uploaded PDFs go to a private bucket and are deleted as soon as the order is printed or closed.
              </p>
            </div>
          </div>
          <div className="surface-panel flex items-start gap-3 p-5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
            <div>
              <p className="font-display text-sm font-semibold text-brand-950">Something went wrong?</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-800">
                There are no automatic refunds. Contact support with your order ID and staff will review it.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-6 text-xs text-gray-500">
          <p className="font-display font-semibold text-pine-900">CtrlP</p>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/terms" className="quiet-link">Terms</Link>
            <Link href="/privacy" className="quiet-link">Privacy</Link>
            <Link href="/refund" className="quiet-link">Refund policy</Link>
            <Link href="/admin" className="quiet-link inline-flex items-center gap-1">
              Staff <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
