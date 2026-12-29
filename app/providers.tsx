"use client";

import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { api, ApiError } from "@/lib/api";
import { supportContact as pickSupportContact } from "@/lib/mode";
import type { AppConfig } from "@/lib/types";
import { ToastProvider } from "@/components/ui/toast";

interface ConfigContextValue {
  config: AppConfig | undefined;
  isLoading: boolean;
  error: Error | null;
  supportContact: string;
  paymentMode: AppConfig["payment_mode"] | undefined;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

function ConfigProvider({ children }: { children: ReactNode }) {
  // /config is the source of truth for the payment mode. It is fetched once and
  // cached; the frontend never trusts its own env var for the mode.
  const query = useQuery({
    queryKey: ["config"],
    queryFn: api.getConfig,
    staleTime: 10 * 60_000,
    retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
  });

  const value = useMemo<ConfigContextValue>(
    () => ({
      config: query.data,
      isLoading: query.isLoading,
      error: query.error as Error | null,
      supportContact: pickSupportContact(process.env.NEXT_PUBLIC_SUPPORT_CONTACT, query.data?.support_contact),
      paymentMode: query.data?.payment_mode,
    }),
    [query.data, query.isLoading, query.error],
  );

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useAppConfig(): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error("useAppConfig must be used inside <Providers>");
  return ctx;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (count, error) =>
              !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 1,
            refetchOnWindowFocus: false,
            staleTime: 30_000,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider>
        <ToastProvider>{children}</ToastProvider>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
