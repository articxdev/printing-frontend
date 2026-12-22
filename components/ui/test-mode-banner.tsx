"use client";

import { AlertTriangle } from "lucide-react";

import { useAppConfig } from "@/app/providers";

/** Persistent banner while the backend is in Cashfree sandbox / test mode. */
export function TestModeBanner() {
  const { paymentMode } = useAppConfig();
  if (paymentMode !== "test") return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-clay-600 px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
      TEST MODE · No real money is charged
    </div>
  );
}
