"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Leaf } from "lucide-react";

import { useAdminAuth } from "@/lib/admin-auth";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { PageSpinner } from "@/components/ui/spinner";
import { TestModeBanner } from "@/components/ui/test-mode-banner";

function LoginForm() {
  const { login, isAuthenticated, isLoading } = useAdminAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace("/admin");
  }, [isAuthenticated, isLoading, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      router.replace(next.startsWith("/admin") ? next : "/admin");
    } catch (err) {
      // Generic error text: never reveal whether the email exists.
      setError(err instanceof ApiError && err.status === 0 ? err.message : "Incorrect email or password.");
      setBusy(false);
    }
  }

  if (isLoading) return <PageSpinner label="Checking your session…" />;

  return (
    <main className="relative flex min-h-[70dvh] items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden className="organic-field -right-20 -top-20 h-80 w-80 bg-brand-200/60" />
      <div aria-hidden className="organic-field -bottom-24 -left-20 h-80 w-80 bg-brand-100" />

      <Card className="relative w-full max-w-sm animate-fade-up space-y-6 p-8">
        <div className="text-center">
          <span className="brand-mark mx-auto mb-4 flex h-14 w-14 text-base font-bold">PK</span>
          <div className="flex items-center justify-center gap-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight">Staff sign in</h1>
            <Leaf className="h-4 w-4 text-brand-400" aria-hidden />
          </div>
          <p className="mt-1.5 text-sm text-gray-500">Manage orders, kiosks and refunds.</p>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Password" htmlFor="password">
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && (
            <p role="alert" className="rounded-2xl border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth size="lg" loading={busy} disabled={!email || !password}>
            Sign in
          </Button>
        </form>
      </Card>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <>
      <TestModeBanner />
      <Suspense fallback={<PageSpinner />}>
        <LoginForm />
      </Suspense>
    </>
  );
}
