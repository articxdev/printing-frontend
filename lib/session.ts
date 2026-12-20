// Order id + token are kept in sessionStorage (never localStorage) so a refresh
// or a reopened tab resumes the flow. Nothing sensitive beyond the order token
// is stored, and it is cleared once the order reaches a terminal state.

export interface StoredOrder {
  orderId: string;
  token: string;
  filename?: string;
  pages?: number;
  copies?: number;
  color?: boolean;
  pageRange?: string;
  pagesSelected?: number;
  amountPaise?: number;
}

const key = (kioskId: string) => `pk:order:${kioskId}`;
const orderKey = (orderId: string) => `pk:order-status:${orderId}`;

function safeGet(k: string): StoredOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(k);
    return raw ? (JSON.parse(raw) as StoredOrder) : null;
  } catch {
    return null;
  }
}

function safeSet(k: string, value: StoredOrder): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(k, JSON.stringify(value));
  } catch {
    // Storage may be disabled; the flow still works without persistence.
  }
}

export const orderSession = {
  load: safeGet,
  save: safeSet,
  clear(kioskId: string) {
    if (typeof window !== "undefined") window.sessionStorage.removeItem(key(kioskId));
  },
};

export function saveOrderStatus(order: StoredOrder): void {
  safeSet(orderKey(order.orderId), order);
}

export function loadOrderStatus(orderId: string): StoredOrder | null {
  return safeGet(orderKey(orderId));
}

export function clearOrderStatus(orderId: string): void {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(orderKey(orderId));
}
