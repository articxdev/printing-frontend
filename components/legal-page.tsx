import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, ShieldCheck, Wallet } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { CtrlPLogo } from "@/components/brand-logo";

const DOCS = [
  { href: "/terms", label: "Terms of service", icon: FileText },
  { href: "/privacy", label: "Privacy policy", icon: ShieldCheck },
  { href: "/refund", label: "Refund policy", icon: Wallet },
];

export interface LegalSection {
  number: string;
  heading: string;
  body: ReactNode;
}

export function LegalPage({
  title,
  subtitle,
  activeHref,
  eyebrow = "CtrlP / Legal",
  sections,
  callout,
  calloutTone = "pine",
}: {
  title: string;
  subtitle: string;
  activeHref: string;
  eyebrow?: string;
  sections: LegalSection[];
  callout?: ReactNode;
  calloutTone?: "pine" | "clay";
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 pb-16 sm:px-6 sm:py-12">
      <Link href="/" className="quiet-link inline-flex items-center gap-1.5 text-xs font-medium">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to CtrlP
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <aside className="space-y-4">
          <div className="pine-surface relative overflow-hidden p-6">
            <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-brand-400/25 blur-2xl" />
            <div className="relative">
              <CtrlPLogo href={null} light compact className="mb-4" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">{eyebrow}</p>
              <h1 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-white">{title}</h1>
              <p className="mt-2 text-xs leading-relaxed text-brand-100/70">{subtitle}</p>
            </div>
          </div>

          <nav aria-label="Legal documents" className="surface-card p-2">
            <p className="eyebrow px-3 pb-2 pt-2">Documents</p>
            <ul className="space-y-1">
              {DOCS.map((doc) => {
                const active = doc.href === activeHref;
                return (
                  <li key={doc.href}>
                    <Link
                      href={doc.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active ? "bg-brand-50 text-brand-900" : "text-gray-600 hover:bg-gray-50 hover:text-ink"
                      }`}
                    >
                      <doc.icon className="h-4 w-4 shrink-0" aria-hidden />
                      {doc.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="space-y-5">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            Placeholder text for development. Have a lawyer review these documents before taking real payments.
          </div>

          {callout && (
            <div
              className={
                calloutTone === "clay"
                  ? "rounded-3xl border border-clay-200 bg-clay-50 p-6 text-clay-900 shadow-card"
                  : "pine-surface relative overflow-hidden p-6"
              }
            >
              {calloutTone === "pine" && (
                <div aria-hidden className="pointer-events-none absolute -right-10 -bottom-12 h-40 w-40 rounded-full bg-brand-400/20 blur-2xl" />
              )}
              <div className="relative text-sm leading-relaxed">{callout}</div>
            </div>
          )}

          <article className="surface-card divide-y divide-gray-200/80 px-5 sm:px-8">
            {sections.map((s) => (
              <section key={s.number} className="py-6 first:pt-7 last:pb-7">
                <div className="flex items-baseline gap-3">
                  <span className="tabular text-xs font-semibold tracking-[0.16em] text-brand-600">{s.number}</span>
                  <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-pine-900">{s.heading}</h2>
                </div>
                <div className="mt-3 space-y-3 pl-0 text-sm leading-relaxed text-gray-700 sm:pl-7">{s.body}</div>
              </section>
            ))}
          </article>

          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-gray-500">
            <p>Questions about an order? Contact the support address shown on your order page.</p>
          </div>
          <SiteFooter compact showStaff />
        </div>
      </div>
    </main>
  );
}
