import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const COMPANY_NAME = "Nexarrive";
export const COMPANY_URL = "https://nexarrive.tech";

/** Shared customer-facing footer: brand, legal links and Nexarrive attribution. */
export function SiteFooter({ compact = false, showStaff = false }: { compact?: boolean; showStaff?: boolean }) {
  return (
    <footer className={compact ? "pt-6" : "mt-10 border-t border-gray-200 pt-6"}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-xs text-gray-600">
          <span className="font-display font-semibold text-pine-900">CtrlP</span> by{" "}
          <a
            href={COMPANY_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:text-brand-800"
          >
            {COMPANY_NAME}
          </a>
        </p>
        <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <Link href="/history" className="quiet-link font-medium">My orders</Link>
          <Link href="/terms" className="quiet-link">Terms</Link>
          <Link href="/privacy" className="quiet-link">Privacy</Link>
          <Link href="/refund" className="quiet-link">Refund policy</Link>
          {showStaff && <Link href="/admin" className="quiet-link">Staff</Link>}
        </nav>
      </div>
      {!compact && (
        <p className="mt-3 text-[11px] text-gray-400">
          © {new Date().getFullYear()} {COMPANY_NAME} ·{" "}
          <a href={COMPANY_URL} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-0.5 hover:text-brand-700">
            nexarrive.tech <ArrowUpRight className="h-3 w-3" aria-hidden />
          </a>
        </p>
      )}
    </footer>
  );
}
