import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-pine-900">This page does not exist</h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">Check the link or scan the QR code on the kiosk again.</p>
      <Link href="/" className="mt-7 inline-flex h-11 w-fit items-center rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white shadow-glow hover:bg-brand-700">
        Go home
      </Link>
      <div className="mt-12">
        <SiteFooter compact showStaff />
      </div>
    </main>
  );
}
