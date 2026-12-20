import { Badge } from "./badge";
import type { OrderStatus } from "@/lib/types";
import { statusLabel } from "@/lib/order-status";

const tones: Record<OrderStatus, "neutral" | "success" | "warning" | "danger" | "info" | "purple"> = {
  CREATED: "neutral",
  READY: "info",
  PAYMENT_PENDING: "warning",
  QUEUED: "info",
  PRINTING: "info",
  DONE: "success",
  FAILED: "danger",
  STALE: "danger",
  REFUND_INITIATED: "purple",
  REFUNDED: "purple",
  EXPIRED: "neutral",
  CANCELLED: "neutral",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tones[status] ?? "neutral"}>{statusLabel(status)}</Badge>;
}

export function KioskStatusBadge({ online, paused, printerOk }: { online: boolean; paused: boolean; printerOk: boolean }) {
  if (paused) return <Badge tone="warning">Paused</Badge>;
  if (!online) return <Badge tone="neutral">Offline</Badge>;
  if (!printerOk) return <Badge tone="danger">Printer fault</Badge>;
  return <Badge tone="success">Online</Badge>;
}
