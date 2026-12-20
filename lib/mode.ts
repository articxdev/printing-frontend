import type { PaymentMode } from "./types";

export type CashfreeMode = "sandbox" | "production";

export function cashfreeModeFromEnv(): CashfreeMode {
  return process.env.NEXT_PUBLIC_CASHFREE_MODE === "production" ? "production" : "sandbox";
}

/**
 * The backend's /config is the source of truth. The frontend's public env var
 * must agree with it; otherwise payment is blocked (never silently proceed).
 */
export function modeMatches(paymentMode: PaymentMode, envMode: CashfreeMode = cashfreeModeFromEnv()): boolean {
  return paymentMode === "test" ? envMode === "sandbox" : envMode === "production";
}

export function modeMismatchMessage(paymentMode: PaymentMode, envMode: CashfreeMode = cashfreeModeFromEnv()): string {
  return `Configuration error: this site is set to Cashfree ${envMode}, but the server is in ${paymentMode} mode. Payment is disabled until the deployment settings match.`;
}

export function supportContact(fallback: string | undefined, serverContact: string | undefined): string {
  return serverContact?.trim() || fallback?.trim() || "the kiosk staff";
}
