import { ApiError } from "./api";

const MESSAGES: Record<string, string> = {
  file_too_large: "That file is too large. Please upload a PDF under 20 MB.",
  not_pdf: "Only PDF, PNG and JPEG files can be printed. Please choose a supported file.",
  invalid_file:
    "We could not read that PDF. It may be corrupted, password-protected or contain no pages.",
  invalid_page_range: "That page range is not valid. Use something like 1-3,5.",
  upload_missing: "We could not find your uploaded file. Please upload it again.",
  kiosk_not_found: "This kiosk could not be found. Scan the QR code on the kiosk again.",
  kiosk_offline: "This kiosk is offline right now. Please try again in a few minutes.",
  kiosk_paused: "This kiosk is paused for maintenance. Please try another kiosk or come back later.",
  printer_fault: "The printer at this kiosk needs attention. Please try again in a few minutes.",
  queue_full: "This kiosk is busy with a long queue. Please try again in a little while.",
  rate_limited: "Too many attempts. Please wait a few minutes and try again.",
  access_required: "Enter the tester access code to continue.",
  bad_code: "That access code is not correct.",
  quote_required: "Choose your print options first.",
  invalid_state: "This order can no longer be changed. Start a new order.",
  already_paid: "Your payment was already received. Open your order page to see the status.",
  payment_error: "We could not start the payment. Please try again.",
  storage_error: "We could not process your file right now. Please try again.",
  network: "We could not reach the server. Check your internet connection and try again.",
  timeout: "That took too long. Check your connection and try again.",
};

/** Turn any thrown value into a short, human sentence. Never leaks internals. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    return MESSAGES[e.code] ?? e.message ?? "Something went wrong. Please try again.";
  }
  if (e instanceof DOMException && e.name === "AbortError") return "Cancelled.";
  if (e instanceof Error && e.message) return e.message;
  return "Something went wrong. Please try again.";
}
