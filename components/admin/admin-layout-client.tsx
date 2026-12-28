"use client";

import { usePathname } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { AdminAuthProvider } from "@/lib/admin-auth";

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";

  // On the login route we don't wrap with AdminAuthProvider: that provider fires
  // GET /admin/me on mount, which made the login form wait on a slow network
  // round-trip ("Checking your session…") before it could even be shown.
  // Signed-in users are redirected by LoginForm only after a successful sign-in.
  if (isLogin) return <>{children}</>;

  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}
