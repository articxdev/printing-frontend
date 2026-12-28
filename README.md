# CtrlP Frontend

Next.js (App Router) + TypeScript + Tailwind web app for the pay-to-print kiosk:

- **Customer flow** (`/machine/[kioskId]`): kiosk status, tester access gate, PDF upload to Supabase Storage, print options with a live server quote, terms gate and Cashfree checkout.
- **Order status** (`/order/[orderId]?token=…`): polling stepper (payment → queue → printing → done), problem states that point to support (never an automatic refund), refund status text.
- **Admin dashboard** (`/admin`): Supabase email link/OTP login (with optional password fallback), admins management, login, overview, Needs Attention, orders, refunds, kiosks + QR codes, settings, diagnostics.

The FastAPI backend for this app lives in `../printkiosk-backend`.

## How it talks to the backend

The browser only ever calls same-origin `/api/...`.

- `next.config.mjs` rewrites `/api/:path*` to `${API_BASE_URL}/:path*`.
- Because of that, the admin httpOnly session cookie is first-party and no CORS is needed.
- Admin state-changing calls send `X-CSRF-Token` (the token comes from `/admin/login` or `/admin/me` and is kept in memory only).

Backend settings that must match this app:

| Backend env | Value |
|---|---|
| `FRONTEND_ORIGIN` / `PUBLIC_APP_URL` | Your frontend origin, e.g. `https://app.example.com` (used for the CSRF Origin check and the Cashfree return URL) |
| `TEST_ACCESS_CODE` | Optional; when set, the customer flow asks for the code before upload |

## Environment variables

| Variable | Public? | Notes |
|---|---|---|
| `API_BASE_URL` | no (build/server) | FastAPI origin, no trailing slash, e.g. `https://api.example.com` |
| `NEXT_PUBLIC_CASHFREE_MODE` | yes | `sandbox` or `production`. Must agree with the backend `/config` mode: sandbox ↔ test, production ↔ live. A mismatch disables the Pay button and is flagged on Diagnostics. |
| `NEXT_PUBLIC_SUPPORT_CONTACT` | yes | Fallback support contact when the backend setting is empty |
| `NEXT_PUBLIC_GIT_COMMIT` | yes | Optional; shown in the admin footer |

Copy `.env.example` to `.env.local` for local UI work. There are no secrets in this project.

## Deploy on Vercel

1. Import the repo as a separate Vercel project (root directory `printkiosk-frontend`).
2. Set the environment variables for **Production** and **Preview** separately:
   - Production: `API_BASE_URL=https://api.<domain>`, `NEXT_PUBLIC_CASHFREE_MODE=sandbox` (until go-live), support contact.
   - Preview: the same shape but point at the preview/staging API. Never put production Cashfree keys anywhere in this project (there are none).
3. Deploy. The `/api/*` rewrite is configured at build time from `API_BASE_URL`, so redeploy after changing it.
4. In the backend, set `FRONTEND_ORIGIN` and `PUBLIC_APP_URL` to this deployment's URL (or your custom domain) and redeploy the backend.
5. Register/whitelist the frontend domain with Cashfree as their docs require, otherwise checkout will not open.

## Cashfree checkout

- The SDK is loaded at runtime from `https://sdk.cashfree.com/js/v3/cashfree.js` (never bundled).
- `NEXT_PUBLIC_CASHFREE_MODE` picks `Cashfree({ mode })`; the backend's `/config` decides whether payment is allowed at all.
- In test mode the payment step shows a collapsible hint with `testsuccess@gocash` / `testfailure@gocash`. It is hidden in live mode.
- Payment sessions are single-use and expire after ~30 minutes: every retry calls `/pay` again for a fresh session.
- The client-side checkout result is never trusted. The order page always asks the backend for the real status.

## Supabase upload CORS

The PDF is uploaded directly from the browser to Supabase Storage using the signed upload URL from `POST /orders` (a raw `PUT` with `Content-Type: application/pdf`). Supabase must allow your frontend origin for that bucket/endpoint (Supabase dashboard → Storage / API CORS settings). If uploads fail with a CORS error, fix that in Supabase, not here.

The CSP in `next.config.mjs` already allows `https://*.supabase.co` connections and Cashfree's script/frames. If you use a custom Supabase domain, add it to `connect-src`.

## Scripts

```bash
npm install
npm run dev        # local UI development (expects API_BASE_URL to point at a reachable backend)
npm run typecheck
npm test           # Vitest + Testing Library
npm run build
npm run e2e        # Playwright; needs E2E_BASE_URL + E2E_KIOSK_ID
```

The Playwright test runs against a **deployed** URL and stops at the payment step:

```bash
E2E_BASE_URL=https://preview.example.com E2E_KIOSK_ID=kiosk-abc123 npx playwright test
```

## Manual test script (deployed, Cashfree sandbox)

1. **Happy path**: open `/machine/<kioskId>` on a phone, upload a 2-page PDF, choose 2 copies B&W, page range `1`, check the quote updates, accept the terms, Pay. In the Cashfree popup use UPI `testsuccess@gocash`. The order page should show payment confirmed → queue → printing → done (the Pi prints), then collect the pages.
2. **Failed payment**: repeat with `testfailure@gocash`. The kiosk should not print; the order page must not claim success.
3. **Closed popup / closed tab**: open checkout, close it, reopen the order link from the same tab. The order page should show the real status and keep polling. If the payment actually succeeded, reconcile should move it to QUEUED within a few minutes.
4. **Kiosk offline**: stop the Pi agent, refresh `/machine/<id>`. Ordering must be blocked with a friendly offline message.
5. **Admin refund**: pay an order, unplug the printer so the job fails, open `/admin` → Needs Attention → Refund. Enter an amount and a required reason, review the confirmation, confirm once. The order should become REFUND_INITIATED and later REFUNDED when Cashfree reports success.
6. **Admin auth**: open `/admin` in a private window → redirect to login. Wrong password shows a generic error. After sign-in, the session survives a reload but not a cookie reset.
7. **Diagnostics**: confirm payment mode, webhook log, cron health and kiosk heartbeats update while an order is paid.

## Go-live switch (environment variables only)

1. `CASHFREE_ENV=production`, production keys and `APP_MODE=live_payments` in the backend.
2. `NEXT_PUBLIC_CASHFREE_MODE=production` in this frontend (Production env), then redeploy.
3. Register the production webhook URL in Cashfree's live dashboard and whitelist the production domain.
4. Confirm `/config` reports `payment_mode: "live"` and the TEST MODE banner is gone.
5. Make one small real payment, print it, refund it from the admin page.

No code changes are required to switch modes.

## Project structure

```
app/
  k/[kioskId]/          customer flow (upload → options → confirm → pay)
  order/[orderId]/      polling order status page
  admin/                login, overview, orders, kiosks, settings, diagnostics
  terms|privacy|refund  placeholder legal pages
  providers.tsx         TanStack Query + /config + toasts
components/
  customer/             kiosk banner, access gate, upload, options, confirm, stepper
  admin/                shell, Needs Attention, refund dialog, order drawer, kiosk cards/QR
  ui/                   buttons, inputs, badges, modal, toast, skeleton, …
lib/
  api.ts                the single typed API client (all endpoints)
  types.ts              hand-written contract types
  admin-auth.tsx        admin session + in-memory CSRF token
  cashfree.ts           CDN SDK loader + checkout helper
  upload.ts             XHR upload with progress/cancel
  mode.ts, payment.ts, admin-guard.ts, order-status.ts, page-range.ts, format.ts, session.ts
tests/                  Vitest unit + component tests
e2e/                    Playwright test against a deployed preview
```

## Security notes and limitations

- Admin auth is the httpOnly cookie only; the CSRF token is in memory, and the frontend keeps no sensitive data in localStorage. Order id + token use sessionStorage so a refresh resumes the flow.
- Status polling stops on terminal states. Problem states always direct the customer to support and never mention an automatic refund.
- A CSP is set in `next.config.mjs`. It necessarily allows `'unsafe-inline'` scripts/styles for Next.js's inline bootstrap; if you add a nonce-based setup, tighten it there. Cashfree and Supabase domains are explicitly allowed.
- The legal pages are placeholders. Have a lawyer review them before taking real payments.
- This project was built and type-checked offline: `npm run build` and `npm test` pass, but nothing has been exercised against a live backend or Cashfree sandbox yet. Do the manual test script first.
