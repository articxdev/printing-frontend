import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-700 text-2xl font-bold text-white">PK</div>
      <div>
        <h1 className="text-2xl font-bold text-ink">Print Kiosk</h1>
        <p className="mt-2 text-sm text-gray-600">
          Upload a PDF, pay, and collect your printout. Scan the QR code on a kiosk to start.
        </p>
      </div>
      <div className="w-full rounded-xl border border-gray-200 bg-white p-5 text-left text-sm text-gray-600 shadow-card">
        <p className="font-medium text-ink">Opening this on a kiosk?</p>
        <p className="mt-1">Scan the QR code stuck on the kiosk. It opens the upload page for that printer.</p>
      </div>
      <div className="flex gap-4 text-xs text-gray-500">
        <Link href="/terms" className="underline">Terms</Link>
        <Link href="/privacy" className="underline">Privacy</Link>
        <Link href="/refund" className="underline">Refund policy</Link>
        <Link href="/admin" className="underline">Staff</Link>
      </div>
    </main>
  );
}
