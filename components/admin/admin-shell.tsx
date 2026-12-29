"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity, LayoutDashboard, LogOut, Menu, Printer, ReceiptText, Settings, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useAdminAuth } from "@/lib/admin-auth";
import { adminRedirectTarget } from "@/lib/admin-guard";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { CtrlPLogo } from "@/components/brand-logo";
import { PageSpinner } from "@/components/ui/spinner";
import { TestModeBanner } from "@/components/ui/test-mode-banner";

const NAV = [
  { href: "/admin", label: "Overview", exact: true, icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/kiosks", label: "Kiosks", icon: Printer },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/diagnostics", label: "Diagnostics", icon: Activity },
  { href: "/admin/admins", label: "Admins", icon: Users },
];

function AdminFooter() {
  // /health pings both Postgres and Supabase Storage, so cache it across
  // admin navigation instead of hitting it on every page mount.
  const health = useQuery({
    queryKey: ["health"],
    queryFn: api.getHealth,
    staleTime: 5 * 60_000,
    refetchOnMount: false,
    retry: false,
  });
  return (
    <footer className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 pb-8 pt-2 text-xs text-gray-400 lg:px-10">
      <span>CtrlP Admin by <a href="https://nexarrive.tech" target="_blank" rel="noreferrer noopener" className="underline decoration-gray-300 underline-offset-2 hover:text-brand-700">Nexarrive</a></span>
      <span>API v{health.data?.version ?? "…"}</span>
      <span>Build {process.env.NEXT_PUBLIC_GIT_COMMIT || "local"}</span>
      {health.data && (
        <span className={health.data.ok ? "font-medium text-brand-600" : "font-medium text-clay-600"}>
          {health.data.ok ? "API healthy" : "API degraded"}
        </span>
      )}
    </footer>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, me, logout } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const target = adminRedirectTarget(pathname || "/admin", isLoading, isAuthenticated);
    if (target) router.replace(target);
  }, [isLoading, isAuthenticated, router, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-dvh">
        <TestModeBanner />
        <PageSpinner label="Checking your session…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-dvh">
        <TestModeBanner />
        <PageSpinner label="Redirecting to sign in…" />
      </div>
    );
  }

  const nav = (
    <nav className="flex flex-col gap-0.5" aria-label="Admin sections">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium",
              active
                ? "bg-brand-500/15 text-white ring-1 ring-inset ring-brand-400/30"
                : "text-brand-50/60 hover:bg-white/5 hover:text-white",
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh">
      <TestModeBanner />
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-hidden bg-pine-950 p-5 lg:flex">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-brand-500/20 blur-3xl" />
          <Link href="/admin" className="relative mb-9 flex items-center gap-3 px-2">
            <CtrlPLogo href={null} light compact />
            <div>
              <p className="text-[15px] font-semibold tracking-tight text-white">CtrlP</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300">Staff console</p>
            </div>
          </Link>
          <p className="relative mb-3 px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300/60">Workspace</p>
          {nav}
          <div className="relative mt-auto space-y-2 border-t border-white/10 pt-5">
            <p className="truncate px-4 text-xs text-brand-100/60">{me?.email}</p>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-brand-50/60 hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="glass-header sticky top-0 z-30 flex h-14 items-center justify-between px-5 lg:hidden">
            <Link href="/admin" className="flex items-center gap-2.5">
              <CtrlPLogo href={null} compact />
              <span className="text-sm font-semibold tracking-tight text-ink">Admin</span>
            </Link>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={menuOpen} className="rounded-md p-2 text-gray-700 hover:bg-gray-100">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>
          {menuOpen && (
            <div className="border-b border-white/10 bg-pine-950 p-5 lg:hidden">
              <p className="mb-3 px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-300/60">Workspace</p>
              {nav}
              <button type="button" onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-brand-50/60 hover:bg-white/5 hover:text-white">
                <LogOut className="h-4 w-4" /> Sign out ({me?.email})
              </button>
            </div>
          )}
          <main className="animate-fade-up p-5 lg:p-10">{children}</main>
          <AdminFooter />
        </div>
      </div>
    </div>
  );
}
