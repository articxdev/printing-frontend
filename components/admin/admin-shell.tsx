"use client";

import { useQuery } from "@tanstack/react-query";
import { Activity, LayoutDashboard, LogOut, Menu, Printer, ReceiptText, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useAdminAuth } from "@/lib/admin-auth";
import { adminRedirectTarget } from "@/lib/admin-guard";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { PageSpinner } from "@/components/ui/spinner";
import { TestModeBanner } from "@/components/ui/test-mode-banner";

const NAV = [
  { href: "/admin", label: "Overview", exact: true, icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/kiosks", label: "Kiosks", icon: Printer },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/diagnostics", label: "Diagnostics", icon: Activity },
];

function AdminFooter() {
  const health = useQuery({ queryKey: ["health"], queryFn: api.getHealth, staleTime: 60_000, retry: false });
  return (
    <footer className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 pb-8 pt-2 text-xs text-gray-400 lg:px-10">
      <span>Print Kiosk Admin</span>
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
    <nav className="relative flex flex-col gap-1.5" aria-label="Admin sections">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium",
              active
                ? "bg-white/10 text-white shadow-soft ring-1 ring-inset ring-white/10"
                : "text-brand-100/70 hover:bg-white/10 hover:text-white",
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden />
            {item.label}
            {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-300" aria-hidden />}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh">
      <TestModeBanner />
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-hidden bg-gradient-to-b from-brand-900 to-brand-800 p-5 lg:flex">
          <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-brand-400/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-300/10 blur-3xl" />
          <Link href="/admin" className="relative mb-8 flex items-center gap-3 px-2 font-semibold">
            <span className="brand-mark flex h-9 w-9 text-xs font-bold ring-1 ring-white/20">PK</span>
            <span className="font-display tracking-tight text-white">Print Kiosk</span>
          </Link>
          <p className="eyebrow relative mb-2 px-4 text-brand-300/70">Workspace</p>
          {nav}
          <div className="relative mt-auto space-y-3 border-t border-white/10 pt-5">
            <p className="truncate px-4 text-xs text-brand-200/70">{me?.email}</p>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-brand-100/70 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="glass-header sticky top-0 z-30 flex items-center justify-between px-5 py-3.5 lg:hidden">
            <Link href="/admin" className="flex items-center gap-2.5 font-semibold">
              <span className="brand-mark flex h-8 w-8 text-xs font-bold">PK</span>
              <span className="font-display tracking-tight">Admin</span>
            </Link>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={menuOpen} className="rounded-full p-2 text-brand-800 hover:bg-brand-50">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>
          {menuOpen && (
            <div className="border-b border-gray-200 bg-brand-900 p-5 lg:hidden">
              <p className="eyebrow mb-2 px-4 text-brand-300/70">Workspace</p>
              {nav}
              <button type="button" onClick={logout} className="mt-3 flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-brand-100/70 hover:bg-white/10 hover:text-white">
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
