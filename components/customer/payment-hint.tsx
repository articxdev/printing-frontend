"use client";

import { ChevronDown, FlaskConical } from "lucide-react";

import { useAppConfig } from "@/app/providers";

/** Sandbox payment help. Rendered only in test mode. */
export function PaymentHint() {
  const { paymentMode } = useAppConfig();
  if (paymentMode !== "test") return null;
  return (
    <details className="group rounded-2xl border border-amber-200 bg-amber-50/70 text-sm text-amber-900">
      <summary className="flex cursor-pointer items-center gap-2 p-4 font-semibold marker:content-none">
        <FlaskConical className="h-4 w-4" aria-hidden />
        Sandbox payment help
        <ChevronDown className="ml-auto h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-2 border-t border-amber-200/70 p-4 leading-relaxed">
        <p>
          Use UPI ID <code className="rounded-md bg-white px-1.5 py-0.5 font-mono text-xs shadow-soft">testsuccess@gocash</code> to succeed or{" "}
          <code className="rounded-md bg-white px-1.5 py-0.5 font-mono text-xs shadow-soft">testfailure@gocash</code> to fail.
        </p>
        <p>For cards, use Cashfree&apos;s test cards; the OTP shown in Cashfree&apos;s sandbox docs applies. Real payment apps will not work in test mode.</p>
      </div>
    </details>
  );
}
