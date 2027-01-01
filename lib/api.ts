// Single typed API client. Every request in the app goes through here.
// The browser calls same-origin /api/*, which Next.js rewrites to the FastAPI
// backend (see next.config.mjs), so the admin httpOnly cookie is first-party.

import type {
  AdminMe,
  HistoryOrder,
  AdminRecord,
  AppConfig,
  AttentionItem,
  Diagnostics,
  HealthResponse,
  KioskAdmin,
  KioskCreated,
  KioskDetail,
  KioskStatus,
  LoginResponse,
  OrderCreateResponse,
  OrderDetail,
  OrderStatusResponse,
  OrderSummary,
  OverviewResponse,
  Paged,
  PayResponse,
  QuoteResponse,
  RefundResponse,
  Settings,
} from "./types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isAccessRequired(): boolean {
    return this.status === 401 && this.code === "access_required";
  }
}

// The admin session is an httpOnly cookie; the CSRF token lives only in memory.
let csrfToken = "";
export function setCsrfToken(token: string): void {
  csrfToken = token;
}
export function getCsrfToken(): string {
  return csrfToken;
}

// Called when an authenticated admin request gets 401 (session expired).
let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null): void {
  unauthorizedHandler = fn;
}

function extractError(status: number, data: unknown): ApiError {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return new ApiError(status, "error", detail);
  if (detail && typeof detail === "object") {
    if (Array.isArray(detail)) {
      const first = detail[0] as { msg?: string; loc?: unknown[] } | undefined;
      return new ApiError(status, "validation", first?.msg ?? "Please check the values you entered.");
    }
    const d = detail as { code?: string; message?: string };
    return new ApiError(status, d.code ?? "error", d.message ?? "Something went wrong.");
  }
  return new ApiError(status, "error", status === 429 ? "Too many requests. Please wait a moment." : "Something went wrong.");
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Send the admin CSRF header (state-changing admin routes). */
  csrf?: boolean;
  timeoutMs?: number;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, csrf = false, timeoutMs = 30_000 } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (csrf) headers["X-CSRF-Token"] = csrfToken;

  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "TimeoutError") {
      throw new ApiError(408, "timeout", "The request took too long. Check your connection and try again.");
    }
    throw new ApiError(0, "network", "We could not reach the server. Check your internet connection and try again.");
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    if (
      res.status === 401 &&
      path.startsWith("/admin/") &&
      !path.startsWith("/admin/login") &&
      !path.startsWith("/admin/otp/") &&
      !path.startsWith("/admin/auth/")
    ) {
      unauthorizedHandler?.();
    }
    throw extractError(res.status, data);
  }
  return data as T;
}

// ------------------------------------------------------------------ public
export const api = {
  getConfig: () => request<AppConfig>("/config"),
  getHealth: () => request<HealthResponse>("/health"),
  getKioskStatus: (kioskId: string) => request<KioskStatus>(`/kiosks/${encodeURIComponent(kioskId)}/status`),
  submitAccessCode: (code: string) => request<{ ok: boolean }>("/access", { method: "POST", body: { code } }),
  createOrder: (body: { kiosk_id: string; filename: string; size: number }) =>
    request<OrderCreateResponse>("/orders", { method: "POST", body }),
  fileReady: (orderId: string, token: string) =>
    request<{ pages: number }>(`/orders/${encodeURIComponent(orderId)}/file-ready`, {
      method: "POST",
      body: { token },
      timeoutMs: 120_000,
    }),
  quote: (orderId: string, body: { token: string; copies: number; color: boolean; page_range: string }) =>
    request<QuoteResponse>(`/orders/${encodeURIComponent(orderId)}/quote`, { method: "POST", body }),
  pay: (orderId: string, token: string) =>
    request<PayResponse>(`/orders/${encodeURIComponent(orderId)}/pay`, {
      method: "POST",
      body: { token, terms_accepted: true },
    }),
  getOrder: (orderId: string, token: string) =>
    request<OrderStatusResponse>(`/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`),
  getOrderByHistoryToken: (orderId: string, h: string) =>
    request<OrderStatusResponse>(`/orders/${encodeURIComponent(orderId)}?h=${encodeURIComponent(h)}`),
  myOrders: () => request<{ items: HistoryOrder[]; days: number }>("/orders/mine"),
  verifyKioskRelease: (kioskId: string, code: string) =>
    request<{ ok: boolean; order_id: string }>("/kiosk-release/verify", { method: "POST", body: { kiosk_id: kioskId, code } }),

  // ----------------------------------------------------------------- admin
  adminLogin: (email: string, password: string) =>
    request<LoginResponse>("/admin/login", { method: "POST", body: { email, password } }),
  adminRequestOtp: (email: string) =>
    request<{ ok: boolean; message: string }>("/admin/otp/request", { method: "POST", body: { email } }),
  adminVerifyOtp: (email: string, code: string) =>
    request<LoginResponse>("/admin/otp/verify", { method: "POST", body: { email, code } }),
  adminExchangeSupabaseSession: (accessToken: string) =>
    request<LoginResponse>("/admin/auth/supabase-session", { method: "POST", body: { access_token: accessToken } }),
  adminLogout: () => request<{ ok: boolean }>("/admin/logout", { method: "POST" }),
  adminMe: () => request<AdminMe>("/admin/me"),
  admins: () => request<{ items: AdminRecord[] }>("/admin/admins"),
  createAdmin: (email: string) => request<AdminRecord>("/admin/admins", { method: "POST", body: { email }, csrf: true }),
  deleteAdmin: (id: number) => request<{ ok: boolean }>(`/admin/admins/${id}`, { method: "DELETE", csrf: true }),
  overview: () => request<OverviewResponse>("/admin/overview"),
  needsAttention: () => request<{ items: AttentionItem[] }>("/admin/needs-attention"),
  orders: (params: {
    status?: string;
    kiosk_id?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: number;
    page_size?: number;
  }) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== null) qs.set(k, String(v));
    });
    return request<Paged<OrderSummary>>(`/admin/orders?${qs.toString()}`);
  },
  orderDetail: (id: string) => request<OrderDetail>(`/admin/orders/${encodeURIComponent(id)}`),
  refundOrder: (id: string, body: { reason: string; amount_paise?: number }) =>
    request<RefundResponse>(`/admin/orders/${encodeURIComponent(id)}/refund`, { method: "POST", body, csrf: true, timeoutMs: 60_000 }),
  retryOrder: (id: string) => request<{ ok: boolean; status: string }>(`/admin/orders/${encodeURIComponent(id)}/retry`, { method: "POST", csrf: true }),
  cancelOrder: (id: string) =>
    request<{ ok: boolean; status: string; note: string | null }>(`/admin/orders/${encodeURIComponent(id)}/cancel`, { method: "POST", csrf: true }),
  kiosks: () => request<{ items: KioskAdmin[] }>("/admin/kiosks"),
  kioskExportUrl: (id: string) => `/api/admin/kiosks/${encodeURIComponent(id)}/export`,
  kioskDetail: (id: string) => request<KioskDetail>(`/admin/kiosks/${encodeURIComponent(id)}`),
  createKiosk: (body: { name: string; location: string; queue_limit?: number }) =>
    request<KioskCreated>("/admin/kiosks", { method: "POST", body, csrf: true }),
  pauseKiosk: (id: string) => request<{ ok: boolean; status: string }>(`/admin/kiosks/${encodeURIComponent(id)}/pause`, { method: "POST", csrf: true }),
  resumeKiosk: (id: string) => request<{ ok: boolean; status: string }>(`/admin/kiosks/${encodeURIComponent(id)}/resume`, { method: "POST", csrf: true }),
  rotateKioskToken: (id: string) =>
    request<{ id: string; token: string; note: string }>(`/admin/kiosks/${encodeURIComponent(id)}/rotate-token`, { method: "POST", csrf: true }),
  updateKioskConsumables: (id: string, body: { paper_sheets?: number; paper_capacity?: number; ink_percent?: number; refill?: boolean }) =>
    request<KioskAdmin>(`/admin/kiosks/${encodeURIComponent(id)}/consumables`, { method: "PUT", body, csrf: true }),
  settings: () => request<Settings>("/admin/settings"),
  updateSettings: (changes: Partial<Settings>) => request<Settings>("/admin/settings", { method: "PUT", body: changes, csrf: true }),
  diagnostics: () => request<Diagnostics>("/admin/diagnostics"),
};
