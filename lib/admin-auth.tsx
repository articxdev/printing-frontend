"use client";

import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";

import { api, setCsrfToken } from "@/lib/api";
import type { AdminMe } from "@/lib/types";

interface AdminAuthValue {
  me: AdminMe | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: ["admin", "me"],
    queryFn: async () => {
      const me = await api.adminMe();
      setCsrfToken(me.csrf); // CSRF token lives in memory only
      return me;
    },
    retry: false,
    staleTime: 60_000,
  });

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.adminLogin(email, password);
      setCsrfToken(res.csrf);
      queryClient.setQueryData(["admin", "me"], { email: res.email, csrf: res.csrf });
      router.replace("/admin");
    },
    [queryClient, router],
  );

  const logout = useCallback(async () => {
    try {
      await api.adminLogout();
    } finally {
      setCsrfToken("");
      queryClient.clear();
      router.replace("/admin/login");
    }
  }, [queryClient, router]);

  const value = useMemo<AdminAuthValue>(
    () => ({
      me: meQuery.data,
      isLoading: meQuery.isLoading,
      isAuthenticated: Boolean(meQuery.data),
      login,
      logout,
    }),
    [meQuery.data, meQuery.isLoading, login, logout],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used inside <AdminAuthProvider>");
  return ctx;
}
