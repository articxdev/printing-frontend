import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/dm-sans";

import "./globals.css";
import { Providers } from "./providers";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.ctrlp.app";
const DESCRIPTION =
  "CtrlP by Nexarrive is a pay-to-print kiosk. Scan the QR code, upload a PDF, PNG or JPEG, pay securely, and collect your printout.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "CtrlP — Print, pay, collect", template: "%s · CtrlP by Nexarrive" },
  description: DESCRIPTION,
  applicationName: "CtrlP",
  authors: [{ name: "Nexarrive", url: "https://nexarrive.tech" }],
  creator: "Nexarrive",
  publisher: "Nexarrive",
  keywords: ["CtrlP", "Nexarrive", "print kiosk", "pay to print", "PDF printing", "photo printing", "nexarrive.tech"],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/ctrlp-icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "CtrlP by Nexarrive",
    title: "CtrlP — Print, pay, collect",
    description: DESCRIPTION,
    images: [{ url: "/favicon.svg", width: 128, height: 128, alt: "CtrlP" }],
  },
  twitter: {
    card: "summary",
    title: "CtrlP — Print, pay, collect",
    description: DESCRIPTION,
    images: ["/icon-512.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a1e14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
