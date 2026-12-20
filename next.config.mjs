/** @type {import('next').NextConfig} */

// The browser only ever calls same-origin /api/*. Next.js proxies those calls to
// the FastAPI backend, which keeps the admin httpOnly session cookie first-party
// and removes the need for CORS.
const API_BASE_URL = (process.env.API_BASE_URL || "").replace(/\/+$/, "");

const isDev = process.env.NODE_ENV !== "production";

// Cashfree checkout is loaded from their CDN and opens its own frames/requests.
// Supabase Storage is contacted directly for the signed PDF upload.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://sdk.cashfree.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.cashfree.com https://*.supabase.co",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co https://*.cashfree.com https://sandbox.cashfree.com https://api.cashfree.com",
  "frame-src 'self' https://*.cashfree.com https://sdk.cashfree.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    if (!API_BASE_URL) return [];
    return [{ source: "/api/:path*", destination: `${API_BASE_URL}/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
