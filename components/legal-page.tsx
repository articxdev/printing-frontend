import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="relative mx-auto max-w-2xl px-5 py-12">
      <div aria-hidden className="organic-field -right-20 -top-20 h-64 w-64 bg-brand-100" />
      <div className="relative">
        <Link href="/" className="quiet-link text-sm">← Back</Link>
        <div className="surface-card mt-5 p-8">
          <p className="eyebrow">Print Kiosk</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
            Placeholder text for development. Have a lawyer review this before taking real payments.
          </p>
          <div className="prose-sm mt-8 space-y-5 text-sm leading-relaxed text-gray-700">{children}</div>
        </div>
      </div>
    </main>
  );
}
