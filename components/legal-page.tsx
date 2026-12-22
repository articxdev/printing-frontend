import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <Link href="/" className="quiet-link text-sm">← Back</Link>
      <div className="mt-6 border-b border-gray-200 pb-6">
        <p className="eyebrow">CtrlP / Legal</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-ink">{title}</h1>
      </div>
      <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
        Placeholder text for development. Have a lawyer review this before taking real payments.
      </p>
      <div className="prose-sm mt-8 space-y-4 text-sm leading-relaxed text-gray-700">{children}</div>
    </main>
  );
}
