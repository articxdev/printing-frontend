"use client";

import { useQuery } from "@tanstack/react-query";
import { LogOut, Menu, X } from "lucide-react";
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
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/kiosks", label: "Kiosks" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/diagnostics", label: "Diagnostics" },
];

function AdminFooter() {
  const health = useQuery({ queryKey: ["health"], queryFn: api.getHealth, staleTime: 60_000, retry: false });
  return (
    <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pb-6 text-xs text-gray-400 lg:px-8">
      <span>Print Kiosk Admin</span>
      <span>API v{health.data?.version ?? "…"}</span>
      <span>Build {process.env.NEXT_PUBLIC_GIT_COMMIT || "local"}</span>
      {health.data && (
        <span className={health.data.ok ? "text-emerald-600" : "text-red-500"}>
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
      <div className="min-h-dvh bg-paper">
        <TestModeBanner />
        <PageSpinner label="Checking your session…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-dvh bg-paper">
        <TestModeBanner />
        <PageSpinner label="Redirecting to sign in…" />
      </div>
    );
  }

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Admin sections">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium",
              active ? "bg-brand-50 text-brand-800" : "text-gray-600 hover:bg-gray-100 hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-paper">
      <TestModeBanner />
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-gray-200 bg-white p-4 lg:flex">
          <Link href="/admin" className="mb-6 flex items-center gap-2 px-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">PK</span>
            Print Kiosk
          </Link>
          {nav}
          <div className="mt-auto space-y-2 border-t border-gray-100 pt-3">
            <p className="truncate px-3 text-xs text-gray-500">{me?.email}</p>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
            <Link href="/admin" className="flex items-center gap-2 font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-sm font-bold text-white">PK</span>
              Admin
            </Link>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={menuOpen} className="rounded-md p-2 hover:bg-gray-100">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </header>
          {menuOpen && (
            <div className="border-b border-gray-200 bg-white p-4 lg:hidden">
              {nav}
              <button type="button" onClick={logout} className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">
                <LogOut className="h-4 w-4" /> Sign out ({me?.email})
              </button>
            </div>
          )}
          <main className="p-4 lg:p-8">{children}</main>
          <AdminFooter />
        </div>
      </div>
    </div>
  );
}
