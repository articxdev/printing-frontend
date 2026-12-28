"use client";

import { usePathname } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { AdminAuthProvider } from "@/lib/admin-auth";

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";
  return (
    <AdminAuthProvider>
      {isLogin ? children : <AdminShell>{children}</AdminShell>}
    </AdminAuthProvider>
  );
}
