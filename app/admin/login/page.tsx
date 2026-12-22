"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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
    <main className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm animate-fade-up overflow-hidden p-0">
        <div className="pine-surface relative overflow-hidden rounded-none rounded-t-3xl px-7 pb-7 pt-9">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-400/30 blur-2xl" />
          <div className="relative">
            <span className="brand-mark mb-5 flex h-9 w-9 bg-brand-600 text-xs font-bold tracking-tight">CP</span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">CtrlP / Staff</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white">Staff sign in</h1>
            <p className="mt-1 text-sm text-brand-100/70">Manage orders, kiosks and refunds.</p>
          </div>
        </div>
        <div className="p-7">
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Password" htmlFor="password">
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && (
            <p role="alert" className="rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth size="lg" loading={busy} disabled={!email || !password}>
            Sign in
          </Button>
        </form>
        </div>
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
