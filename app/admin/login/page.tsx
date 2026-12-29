"use client";

import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAppConfig } from "@/app/providers";
import { CtrlPLogo } from "@/components/brand-logo";
import { api, setCsrfToken } from "@/lib/api";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { spinner } from "@/components/ui/spinner";
import { TestModeBanner } from "@/components/ui/test-mode-banner";

type Mode = "otp-email" | "otp-code" | "password";

function LoginForm() {
  const { config } = useAppConfig();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";
  const expired = searchParams.get("reason") === "expired";

  const [mode, setMode] = useState<Mode>("otp-email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const [exchanging, setExchanging] = useState(false);
  const [exchangeError, setExchangeError] = useState<string | null>(null);

  const passwordEnabled = config?.password_login_enabled ?? false;

  function finish(res: { email: string; csrf: string }) {
    setCsrfToken(res.csrf);
    router.replace(next.startsWith("/admin") ? next : "/admin");
  }

  function friendlyError(err: unknown, fallback: string): string {
    if (err instanceof ApiError && err.status === 0) return err.message;
    if (err instanceof ApiError && err.code === "rate_limited") return err.message;
    return fallback;
  }

  // Background session check: only redirect once we KNOW the user is signed in.
  // The form stays visible immediately while this runs, so there is no blocking
  // "Checking your session…" spinner on the login page.
  useEffect(() => {
    let alive = true;
    api.adminMe()
      .then((me) => {
        if (!alive) return;
        setCsrfToken(me.csrf);
        router.replace(next.startsWith("/admin") ? next : "/admin");
      })
      .catch(() => {
        // 401 = not signed in; stay on the form with no error message.
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Supabase's default (free-plan) email sends a magic link. Clicking it
  // redirects here with #access_token=...; exchange it for our admin cookie.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes("access_token=")) return;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const accessToken = params.get("access_token");
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (!accessToken) return;
    setExchanging(true);
    api.adminExchangeSupabaseSession(accessToken)
      .then(finish)
      .catch((err) => {
        setExchangeError(friendlyError(err, "That sign-in link is invalid or has expired."));
        setExchanging(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    if (busy || !email.trim() || resendIn > 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await api.adminRequestOtp(email.trim());
      setMode("otp-code");
      setCode("");
      setResendIn(60);
      setNotice("If this address is an admin, a sign-in link or 6-digit code has been sent to their email.");
    } catch (err) {
      setError(friendlyError(err, "We could not send the sign-in email. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    if (busy || code.trim().length < 4) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.adminVerifyOtp(email.trim(), code.trim());
      finish(res);
    } catch (err) {
      setError(friendlyError(err, "That sign-in code is incorrect or has expired."));
      setBusy(false);
    }
  }

  async function submitPassword(e: FormEvent) {
    e.preventDefault();
    if (busy || !email.trim() || !password) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.adminLogin(email.trim(), password);
      finish(res);
    } catch (err) {
      // Generic error text: never reveal whether the email exists.
      setError(friendlyError(err, "Incorrect email or password."));
      setBusy(false);
    }
  }

  const title = mode === "password" ? "Password sign in" : "Email sign-in code";
  const subtitle =
    mode === "otp-email"
      ? "We will email a one-time link or code to your admin address."
      : mode === "otp-code"
        ? `Enter the 6-digit code sent to ${email.trim()}.`
        : "Sign in with your admin password.";

  return (
    <main className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm animate-fade-up overflow-hidden p-0">
        <div className="pine-surface relative overflow-hidden rounded-none rounded-t-3xl px-7 pb-7 pt-9">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-400/30 blur-2xl" />
          <div className="relative">
            <CtrlPLogo href={null} light compact className="mb-5" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">CtrlP / Staff</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white">Staff sign in</h1>
            <p className="mt-1 text-sm text-brand-100/70">{subtitle}</p>
          </div>
        </div>

        <div className="p-7">
          {exchanging && (
            <p role="status" className="mb-5 flex items-center gap-2 text-sm text-brand-800">
              <span className={spinner("h-4 w-4")} aria-hidden /> Signing you in…
            </p>
          )}
          {exchangeError && (
            <p role="alert" className="mb-5 rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
              {exchangeError}
            </p>
          )}
          {expired && (
            <p role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
              Your admin session ended after 1 hour. Sign in again with your email code to continue.
            </p>
          )}
          {mode === "otp-email" && (
            <form onSubmit={sendCode} className="space-y-5">
              <Field label="Admin email" htmlFor="email">
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
              </Field>
              {notice && <p className="rounded-lg border border-brand-200 bg-brand-50 p-3.5 text-sm text-brand-900">{notice}</p>}
              {error && (
                <p role="alert" className="rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
                  {error}
                </p>
              )}
              <Button type="submit" fullWidth size="lg" loading={busy} disabled={!email.trim() || exchanging}>
                <Mail className="h-4 w-4" /> Send sign-in code
              </Button>
              {passwordEnabled && (
                <button type="button" onClick={() => { setMode("password"); setError(null); }} className="quiet-link mx-auto block text-xs">
                  Use password instead
                </button>
              )}
            </form>
          )}

          {mode === "otp-code" && (
            <form onSubmit={verifyCode} className="space-y-5">
              <div className="flex items-start gap-2 rounded-lg border border-brand-200 bg-brand-50 p-3 text-xs leading-relaxed text-brand-900">
                <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{notice || `We emailed a 6-digit code to ${email.trim()}.`}</span>
              </div>
              <Field label="6-digit code" htmlFor="code">
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{4,12}"
                  maxLength={12}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
                  className="text-center text-lg tracking-[0.3em]"
                  required
                  autoFocus
                />
              </Field>
              {error && (
                <p role="alert" className="rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
                  {error}
                </p>
              )}
              <Button type="submit" fullWidth size="lg" loading={busy} disabled={code.trim().length < 4 || exchanging}>
                <KeyRound className="h-4 w-4" /> {title}
              </Button>
              <div className="flex items-center justify-between text-xs">
                <button type="button" onClick={() => { setMode("otp-email"); setError(null); }} className="quiet-link inline-flex items-center gap-1">
                  <ArrowLeft className="h-3.5 w-3.5" /> Change email
                </button>
                <button
                  type="button"
                  onClick={() => sendCode()}
                  disabled={busy || resendIn > 0}
                  className="quiet-link disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
                </button>
              </div>
              {passwordEnabled && (
                <button type="button" onClick={() => { setMode("password"); setError(null); }} className="quiet-link mx-auto block text-xs">
                  Use password instead
                </button>
              )}
            </form>
          )}

          {mode === "password" && (
            <form onSubmit={submitPassword} className="space-y-5">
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
              <Button type="submit" fullWidth size="lg" loading={busy} disabled={!email || !password || exchanging}>
                Sign in
              </Button>
              <button type="button" onClick={() => { setMode("otp-email"); setError(null); }} className="quiet-link mx-auto block text-xs">
                Sign in with an email code instead
              </button>
            </form>
          )}
        </div>
      </Card>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <>
      <TestModeBanner />
      <Suspense fallback={<main className="min-h-[70dvh]" />}>
        <LoginForm />
      </Suspense>
    </>
  );
}
