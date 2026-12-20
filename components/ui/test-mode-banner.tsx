"use client";

import { AlertTriangle } from "lucide-react";

import { useAppConfig } from "@/app/providers";

/** Persistent banner while the backend is in Cashfree sandbox / test mode. */
export function TestModeBanner() {
  const { paymentMode } = useAppConfig();
  if (paymentMode !== "test") return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-clay-600 px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-white sm:text-sm">
      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
      TEST MODE: no real money is charged
    </div>
  );
}
