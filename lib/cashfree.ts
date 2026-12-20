// Loads Cashfree's checkout SDK from their CDN (never bundled or self-hosted).

import type { CashfreeMode } from "./mode";

const SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

interface CashfreeCheckoutResult {
  error?: { message?: string } | null;
  redirect?: boolean;
  paymentDetails?: unknown;
}

interface CashfreeInstance {
  checkout(options: { paymentSessionId: string; redirectTarget: "_modal" | "_self" }): Promise<CashfreeCheckoutResult>;
}

declare global {
  interface Window {
    Cashfree?: (options: { mode: CashfreeMode }) => CashfreeInstance;
  }
}

let loader: Promise<void> | null = null;

export function loadCashfreeSdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Cashfree can only load in the browser."));
  if (window.Cashfree) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Could not load the payment SDK.")));
      return;
    }
    const script = document.createElement("script");
    script.src = SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loader = null;
      reject(new Error("Could not load the payment SDK. Check your connection and try again."));
    };
    document.head.appendChild(script);
  });
  return loader;
}

export async function openCashfreeCheckout(paymentSessionId: string, mode: CashfreeMode): Promise<void> {
  await loadCashfreeSdk();
  if (!window.Cashfree) throw new Error("The payment SDK did not initialise. Please try again.");
  const cashfree = window.Cashfree({ mode });
  const result = await cashfree.checkout({ paymentSessionId, redirectTarget: "_modal" });
  if (result?.error) {
    throw new Error(result.error.message || "The payment window could not be opened. Please try again.");
  }
}
