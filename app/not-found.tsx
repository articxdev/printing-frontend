import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-5xl font-bold text-brand-700">404</p>
      <h1 className="text-xl font-semibold">This page does not exist</h1>
      <p className="text-sm text-gray-600">Check the link or scan the QR code on the kiosk again.</p>
      <Link href="/" className="rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-medium text-white">
        Go home
      </Link>
    </main>
  );
}
