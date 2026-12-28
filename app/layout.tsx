import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/dm-sans";

import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: { default: "CtrlP — Print, pay, collect", template: "%s · CtrlP" },
  description: "Upload a PDF at the kiosk, pay securely, and collect your printout.",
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
