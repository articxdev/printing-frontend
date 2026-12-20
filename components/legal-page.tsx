import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/" className="text-sm text-brand-700 underline">
        ← Back
      </Link>
      <h1 className="mt-4 text-2xl font-bold">{title}</h1>
      <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        Placeholder text for development. Have a lawyer review this before taking real payments.
      </p>
      <div className="prose-sm mt-6 space-y-4 text-sm leading-relaxed text-gray-700">{children}</div>
    </main>
  );
}
