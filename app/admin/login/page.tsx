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
    <div className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm space-y-5">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-lg font-bold text-white">PK</div>
          <h1 className="text-xl font-bold">Staff sign in</h1>
          <p className="mt-1 text-sm text-gray-500">Manage orders, kiosks and refunds.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Password" htmlFor="password">
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth size="lg" loading={busy} disabled={!email || !password}>
            Sign in
          </Button>
        </form>
      </Card>
    </div>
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
