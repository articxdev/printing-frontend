// Types mirrored from the FastAPI backend contract (app/routers/*, app/schemas.py).
// Hand-written on purpose: the frontend depends on the deployed contract, not on
// the backend's Python types.

export type OrderStatus =
  | "CREATED"
  | "READY"
  | "PAYMENT_PENDING"
  | "QUEUED"
  | "PRINTING"
  | "DONE"
  | "FAILED"
  | "STALE"
  | "REFUND_INITIATED"
  | "REFUNDED"
  | "EXPIRED"
  | "CANCELLED";

export type PaymentMode = "test" | "live";

export interface AppConfig {
  payment_mode: PaymentMode;
  support_contact: string;
  password_login_enabled: boolean;
}

export interface HealthResponse {
  ok: boolean;
  database: boolean;
  storage: boolean;
  version: string;
  payment_mode: PaymentMode;
}

export interface KioskStatus {
  online: boolean;
  paused: boolean;
  printer_ok: boolean;
  ready: boolean;
  reason: string | null;
  message: string | null;
  queue_length: number;
  est_wait_min: number;
  name: string;
}

export interface OrderCreateResponse {
  order_id: string;
  token: string;
  upload_url: string;
  upload_token: string;
  upload_path: string;
  bucket: string;
}

export interface QuoteResponse {
  amount_paise: number;
  pages_selected: number;
}

export interface PayResponse {
  payment_session_id: string;
}

export interface OrderStatusResponse {
  order_id: string;
  status: OrderStatus;
  message: string;
  queue_position: number | null;
  pages: number | null;
  pages_selected: number | null;
  copies: number | null;
  color: boolean | null;
  amount_paise: number | null;
  refund_status: string | null;
  support_contact: string;
  release_code: string | null;
  release_expires_at: string | null;
  release_verified_at: string | null;
}

// ---------------------------------------------------------------- admin
export interface AdminMe {
  email: string;
  csrf: string;
  expires_in_seconds: number;
}

export interface HistoryOrder {
  order_id: string;
  status: OrderStatus;
  created_at: string | null;
  amount_paise: number | null;
  pages: number | null;
  copies: number | null;
  color: boolean | null;
  filename: string | null;
  history_token: string;
}

export interface AdminRecord {
  id: number;
  email: string;
  created_at: string | null;
}

export interface LoginResponse {
  email: string;
  csrf: string;
  expires_in_seconds?: number;
}

export interface OrderSummary {
  id: string;
  kiosk_id: string;
  status: OrderStatus;
  amount_paise: number | null;
  pages: number | null;
  pages_selected: number | null;
  copies: number | null;
  color: boolean | null;
  filename: string | null;
  created_at: string | null;
  paid_at: string | null;
  failure_reason: string | null;
  file_present: boolean;
}

export interface OrderEvent {
  id: number;
  type: string;
  actor: string | null;
  from: string | null;
  to: string | null;
  detail: Record<string, unknown> | null;
  at: string | null;
}

export interface RefundRecord {
  id: number;
  refund_id: string;
  cf_refund_id: string | null;
  amount_paise: number;
  status: string;
  reason: string;
  error: string | null;
  initiated_by: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface OrderDetail extends OrderSummary {
  page_range: string | null;
  file_size: number | null;
  cashfree_order_id: string | null;
  cashfree_payment_id: string | null;
  terms_accepted_at: string | null;
  expires_at: string | null;
  file_deleted_at: string | null;
  refunded_paise: number;
  events: OrderEvent[];
  refunds: RefundRecord[];
}

export interface AttentionItem extends OrderSummary {
  reason: string;
  minutes_since_payment: number | null;
  can_retry: boolean;
  can_refund: boolean;
}

export interface KioskAdmin {
  id: string;
  name: string;
  location: string;
  status: "online" | "offline" | "paused";
  online: boolean;
  last_heartbeat: string | null;
  printer_state: string | null;
  paper_state: string | null;
  ink_levels: Record<string, unknown> | null;
  printer_ok: boolean;
  fault_hold: boolean;
  agent_version: string | null;
  temperature: number | null;
  disk_free_mb: number | null;
  queue_length: number;
  queue_limit: number | null;
  paper_sheets: number | null;
  paper_capacity: number | null;
  ink_percent: number | null;
  consumables_updated_at: string | null;
  created_at: string | null;
}

export interface KioskDetail extends KioskAdmin {
  recent_events: { type: string; actor: string | null; order_id: string | null; detail: Record<string, unknown> | null; at: string | null }[];
  recent_orders: OrderSummary[];
  recent_errors: { order_id: string; error: string | null; at: string | null }[];
}

export interface RevenueWindow {
  revenue_paise: number;
  refunded_paise: number;
  net_paise: number;
  orders: number;
  printed: number;
}

export interface OverviewResponse {
  kiosks: KioskAdmin[];
  totals: { today: RevenueWindow; last_7_days: RevenueWindow; last_30_days: RevenueWindow };
  per_kiosk_30d: Record<string, { orders: number; revenue_paise: number }>;
  daily_7d: { date: string; revenue_paise: number; orders: number }[];
  needs_attention_count: number;
  payment_mode: PaymentMode;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface Settings {
  price_bw_paise: number;
  price_color_paise: number;
  max_pages: number;
  queue_limit: number;
  avg_minutes_per_job: number;
  support_contact: string;
}

export interface Diagnostics {
  payment_mode: PaymentMode;
  app_mode: string;
  cashfree_env: string;
  cashfree_api_version: string;
  app_version: string;
  last_valid_webhook_at: string | null;
  recent_webhooks: { at: string | null; outcome: string; order_id: string | null; event_type: string | null }[];
  cron: Record<string, { last_run: string | null; last_ok: string | null; last_result: string | null; last_summary: Record<string, unknown> | null }>;
  order_counts: Record<string, number>;
  kiosks: { id: string; name: string; status: string; online: boolean; last_heartbeat: string | null }[];
  storage: { files_present: number; bytes_present: number; note: string };
  server_time: string;
}

export interface KioskCreated {
  id: string;
  name: string;
  token: string;
  note: string;
}

export interface RefundResponse {
  refund: RefundRecord;
  order_status: OrderStatus;
  message: string;
}
