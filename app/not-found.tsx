import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden gap-5 px-6 text-center">
      <div aria-hidden className="organic-field -right-20 -top-20 h-72 w-72 bg-brand-100" />
      <div aria-hidden className="organic-field -bottom-24 -left-20 h-72 w-72 bg-brand-200/60" />
      <div className="relative animate-fade-up">
        <span className="brand-mark mx-auto mb-6 flex h-12 w-12 text-sm font-bold">PK</span>
        <p className="font-display text-6xl font-semibold tracking-tight text-brand-700">404</p>
        <h1 className="mt-3 font-display text-xl font-semibold tracking-tight">This page does not exist</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">Check the link or scan the QR code on the kiosk again.</p>
        <Link href="/" className="mt-7 inline-flex rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-800">
          Go home
        </Link>
      </div>
    </main>
  );
}
