import type { OrderStatus } from "./types";

export const TERMINAL_STATUSES: OrderStatus[] = ["DONE", "FAILED", "STALE", "REFUNDED", "EXPIRED", "CANCELLED"];

export function isTerminal(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

/** Problem states: the customer must contact support. No refund is promised. */
export const PROBLEM_STATUSES: OrderStatus[] = ["FAILED", "STALE"];

export function isProblem(status: OrderStatus): boolean {
  return PROBLEM_STATUSES.includes(status);
}

export const PROBLEM_MESSAGE =
  "There was a problem printing your document. Please contact support with your order ID so we can resolve it.";

export function statusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    CREATED: "Uploading",
    READY: "Ready to pay",
    PAYMENT_PENDING: "Confirming payment",
    QUEUED: "In queue",
    PRINTING: "Printing",
    DONE: "Done",
    FAILED: "Print failed",
    STALE: "Unprinted (stale)",
    REFUND_INITIATED: "Refund in progress",
    REFUNDED: "Refunded",
    EXPIRED: "Expired",
    CANCELLED: "Cancelled",
  };
  return labels[status] ?? status;
}

export type StepperStep = "paid" | "queued" | "printing" | "done";

export function currentStep(status: OrderStatus): StepperStep | null {
  switch (status) {
    case "PAYMENT_PENDING":
    case "READY":
    case "CREATED":
      return null;
    case "QUEUED":
      return "queued";
    case "PRINTING":
      return "printing";
    case "DONE":
      return "done";
    default:
      return null;
  }
}

export const STEP_LABELS: { key: StepperStep; label: string }[] = [
  { key: "paid", label: "Payment confirmed" },
  { key: "queued", label: "In queue" },
  { key: "printing", label: "Printing" },
  { key: "done", label: "Done" },
];
