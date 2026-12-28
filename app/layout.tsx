import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/dm-sans";

import "./globals.css";
import { Providers } from "./providers";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.ctrlp.app";
const DESCRIPTION =
  "CtrlP by Nexarrive is a pay-to-print kiosk. Scan the QR code, upload a PDF, pay securely, and collect your printout.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "CtrlP — Print, pay, collect", template: "%s · CtrlP by Nexarrive" },
  description: DESCRIPTION,
  applicationName: "CtrlP",
  authors: [{ name: "Nexarrive", url: "https://nexarrive.tech" }],
  creator: "Nexarrive",
  publisher: "Nexarrive",
  keywords: ["CtrlP", "Nexarrive", "print kiosk", "pay to print", "PDF printing", "kiosk printing", "nexarrive.tech"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "CtrlP by Nexarrive",
    title: "CtrlP — Print, pay, collect",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: "CtrlP — Print, pay, collect",
    description: DESCRIPTION,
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
