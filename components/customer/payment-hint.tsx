"use client";

import { ChevronDown, FlaskConical } from "lucide-react";

import { useAppConfig } from "@/app/providers";

/** Sandbox payment help. Rendered only in test mode. */
export function PaymentHint() {
  const { paymentMode } = useAppConfig();
  if (paymentMode !== "test") return null;
  return (
    <details className="group rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-900">
      <summary className="flex cursor-pointer items-center gap-2 p-3 font-medium marker:content-none">
        <FlaskConical className="h-4 w-4" aria-hidden />
        Sandbox payment help
        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-1 border-t border-amber-200 p-3">
        <p>
          Use UPI ID <code className="rounded bg-white px-1 py-0.5 font-mono text-xs">testsuccess@gocash</code> to succeed or{" "}
          <code className="rounded bg-white px-1 py-0.5 font-mono text-xs">testfailure@gocash</code> to fail.
        </p>
        <p>For cards, use Cashfree&apos;s test cards; the OTP shown in Cashfree&apos;s sandbox docs applies. Real payment apps will not work in test mode.</p>
      </div>
    </details>
  );
}
