"use client";

import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useState } from "react";

import { KioskCard } from "@/components/admin/kiosk-card";
import { KioskDetailDialog } from "@/components/admin/kiosk-detail-dialog";
import { NeedsAttention } from "@/components/admin/needs-attention";
import { Stat } from "@/components/admin/stat";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { CardSkeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatRupees } from "@/lib/format";

function RevenueChart({ daily }: { daily: { date: string; revenue_paise: number; orders: number }[] }) {
  const max = Math.max(1, ...daily.map((d) => d.revenue_paise));
  return (
    <div className="flex h-40 items-end gap-2" role="img" aria-label="Revenue for the last 7 days">
      {daily.map((d) => (
        <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
          <span className="text-[10px] tabular-nums text-gray-500">{d.revenue_paise ? formatRupees(d.revenue_paise) : ""}</span>
          <div
            className="w-full rounded-t bg-brand-600 transition-all"
            style={{ height: `${Math.max(2, (d.revenue_paise / max) * 100)}%` }}
            title={`${d.date}: ${formatRupees(d.revenue_paise)} (${d.orders} orders)`}
          />
          <span className="text-[10px] text-gray-500">{d.date.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminOverviewPage() {
  const [viewKiosk, setViewKiosk] = useState<string | null>(null);
  const overview = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: api.overview,
    refetchInterval: 20_000,
  });

  const o = overview.data;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Overview</h1>
        <Button size="sm" variant="secondary" onClick={() => overview.refetch()} loading={overview.isFetching}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      <NeedsAttention />

      {overview.isError && <ErrorBanner message={errorMessage(overview.error)} onRetry={() => overview.refetch()} />}

      {overview.isLoading && (
        <div className="grid gap-3 sm:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {o && (
        <>
          <section aria-labelledby="revenue-title" className="space-y-3">
            <h2 id="revenue-title" className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Revenue
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["Today", o.totals.today],
                  ["Last 7 days", o.totals.last_7_days],
                  ["Last 30 days", o.totals.last_30_days],
                ] as const
              ).map(([label, w]) => (
                <Stat
                  key={label}
                  label={label}
                  value={formatRupees(w.net_paise)}
                  hint={`${w.orders} paid · ${w.printed} printed${w.refunded_paise ? ` · ${formatRupees(w.refunded_paise)} refunded` : ""}`}
                />
              ))}
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardTitle className="mb-3">Last 7 days</CardTitle>
              <RevenueChart daily={o.daily_7d} />
            </Card>
            <Card>
              <CardTitle className="mb-3">Per kiosk (30 days)</CardTitle>
              {Object.keys(o.per_kiosk_30d).length === 0 ? (
                <EmptyState title="No paid orders yet" />
              ) : (
                <ul className="divide-y text-sm">
                  {Object.entries(o.per_kiosk_30d).map(([kioskId, row]) => {
                    const kiosk = o.kiosks.find((k) => k.id === kioskId);
                    return (
                      <li key={kioskId} className="flex items-center justify-between py-2">
                        <span className="truncate">{kiosk?.name ?? kioskId}</span>
                        <span className="ml-3 shrink-0 tabular-nums">
                          {formatRupees(row.revenue_paise)} <span className="text-gray-400">· {row.orders}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>

          <section aria-labelledby="kiosks-title" className="space-y-3">
            <h2 id="kiosks-title" className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Kiosks
            </h2>
            {o.kiosks.length === 0 ? (
              <EmptyState title="No kiosks yet" description="Add a kiosk from the Kiosks page to get a token and QR code." />
            ) : (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {o.kiosks.map((k) => (
                  <KioskCard key={k.id} kiosk={k} onView={setViewKiosk} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <KioskDetailDialog kioskId={viewKiosk} onClose={() => setViewKiosk(null)} />
    </div>
  );
}
