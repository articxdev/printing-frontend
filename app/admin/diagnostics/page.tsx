"use client";

import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { useAppConfig } from "@/app/providers";
import { Stat } from "@/components/admin/stat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { ErrorBanner } from "@/components/ui/error-banner";
import { PageSpinner } from "@/components/ui/spinner";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatBytes, formatDateTime, timeAgo } from "@/lib/format";
import { cashfreeModeFromEnv, modeMatches } from "@/lib/mode";

const CRON_STALE_MS = 30 * 60_000;

function isStale(iso: string | null | undefined, ms = CRON_STALE_MS): boolean {
  if (!iso) return true;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) || Date.now() - t > ms;
}

export default function DiagnosticsPage() {
  const { paymentMode, config } = useAppConfig();
  const diag = useQuery({ queryKey: ["admin", "diagnostics"], queryFn: api.diagnostics, refetchInterval: 30_000 });
  const d = diag.data;
  const envMode = cashfreeModeFromEnv();
  const mismatch = paymentMode ? !modeMatches(paymentMode, envMode) : false;
  const pendingCount = d?.order_counts["PAYMENT_PENDING"] ?? 0;
  const webhookStale = Boolean(d) && (isStale(d?.last_valid_webhook_at, 60 * 60_000) && pendingCount > 0);
  const offlineKiosks = (d?.kiosks ?? []).filter((k) => !k.online);
  const badCron = Object.entries(d?.cron ?? {}).filter(([, c]) => isStale(c.last_run));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Diagnostics</h1>
        <Button size="sm" variant="secondary" onClick={() => diag.refetch()} loading={diag.isFetching}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {diag.isError && <ErrorBanner message={errorMessage(diag.error)} onRetry={() => diag.refetch()} />}
      {diag.isLoading && <PageSpinner />}

      {d && (
        <>
          {(mismatch || webhookStale || badCron.length > 0 || offlineKiosks.length > 0) && (
            <div className="space-y-3 rounded-2xl border border-clay-200 bg-clay-50 p-5 text-sm text-clay-900">
              <p className="font-semibold">Problems detected</p>
              <ul className="list-inside list-disc space-y-1">
                {mismatch && <li>Payment mode mismatch: the site is configured for Cashfree {envMode}, but the server is in {paymentMode} mode.</li>}
                {webhookStale && <li>No valid webhook for over an hour while {pendingCount} payment{pendingCount === 1 ? " is" : "s are"} pending. Check the Cashfree webhook URL.</li>}
                {badCron.map(([name, c]) => (
                  <li key={name}>
                    Cron &quot;{name}&quot; has not run in the last 30 minutes ({c.last_run ? timeAgo(c.last_run) : "never"}). Check GitHub Actions.
                  </li>
                ))}
                {offlineKiosks.length > 0 && <li>{offlineKiosks.length} kiosk(s) offline: {offlineKiosks.map((k) => k.name).join(", ")}.</li>}
              </ul>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Payment mode" value={d.payment_mode === "test" ? "TEST" : "LIVE"} hint={`APP_MODE ${d.app_mode}`} tone={d.payment_mode === "test" ? "default" : "success"} />
            <Stat label="Cashfree" value={d.cashfree_env} hint={`API version ${d.cashfree_api_version}`} />
            <Stat label="Last valid webhook" value={d.last_valid_webhook_at ? timeAgo(d.last_valid_webhook_at) : "never"} hint={formatDateTime(d.last_valid_webhook_at)} tone={webhookStale ? "danger" : "default"} />
            <Stat label="API version" value={d.app_version} hint={`Server time ${formatDateTime(d.server_time)}`} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardTitle className="mb-3">Cron jobs</CardTitle>
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-gray-500">
                  <tr>
                    <th className="py-1">Job</th>
                    <th className="py-1">Last run</th>
                    <th className="py-1">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {Object.entries(d.cron).map(([name, c]) => (
                    <tr key={name} className={isStale(c.last_run) ? "text-clay-700" : ""}>
                      <td className="py-1.5 font-medium">{name}</td>
                      <td className="py-1.5">{c.last_run ? timeAgo(c.last_run) : "never"}</td>
                      <td className="py-1.5">
                        <Badge tone={c.last_result === "ok" ? "success" : c.last_result === "failed" ? "danger" : "warning"}>{c.last_result ?? "—"}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            <Card>
              <CardTitle className="mb-3">Orders by status</CardTitle>
              {Object.keys(d.order_counts).length === 0 ? (
                <p className="text-sm text-gray-500">No orders yet.</p>
              ) : (
                <ul className="grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(d.order_counts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([status, count]) => (
                      <li key={status} className="flex items-center justify-between rounded-xl bg-brand-50/70 px-3 py-1.5">
                        <span className="truncate text-gray-600">{status.replaceAll("_", " ")}</span>
                        <span className="font-semibold tabular-nums">{count}</span>
                      </li>
                    ))}
                </ul>
              )}
            </Card>
          </div>

          <Card>
            <CardTitle className="mb-3">Recent webhook attempts</CardTitle>
            {d.recent_webhooks.length === 0 ? (
              <p className="text-sm text-gray-500">No webhook attempts recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-gray-500">
                    <tr>
                      <th className="py-1">When</th>
                      <th className="py-1">Outcome</th>
                      <th className="py-1">Order</th>
                      <th className="py-1">Event</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {d.recent_webhooks.map((w, i) => (
                      <tr key={i}>
                        <td className="py-1.5 text-gray-500">{formatDateTime(w.at)}</td>
                        <td className="py-1.5">
                          <Badge tone={w.outcome === "valid" ? "success" : w.outcome === "duplicate" || w.outcome === "ignored" ? "neutral" : "danger"}>{w.outcome}</Badge>
                        </td>
                        <td className="py-1.5 font-mono text-xs">{w.order_id ?? "—"}</td>
                        <td className="py-1.5 text-gray-600">{w.event_type ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardTitle className="mb-3">Kiosk heartbeats</CardTitle>
              <ul className="divide-y text-sm">
                {d.kiosks.map((k) => (
                  <li key={k.id} className="flex items-center justify-between py-2">
                    <span className="truncate">{k.name}</span>
                    <span className={k.online ? "font-medium text-brand-700" : "font-medium text-clay-700"}>{timeAgo(k.last_heartbeat)}</span>
                  </li>
                ))}
                {d.kiosks.length === 0 && <li className="py-2 text-gray-500">No kiosks.</li>}
              </ul>
            </Card>
            <Card>
              <CardTitle className="mb-3">Uploads storage</CardTitle>
              <p className="text-2xl font-bold">{formatBytes(d.storage.bytes_present)}</p>
              <p className="text-sm text-gray-500">{d.storage.files_present} file(s) tracked</p>
              <p className="mt-2 text-xs text-gray-400">{d.storage.note}</p>
            </Card>
          </div>

          {config && (
            <p className="text-xs text-gray-400">
              Frontend Cashfree mode: {envMode} · Backend payment mode: {config.payment_mode} · Support contact: {config.support_contact || "not set"}
            </p>
          )}
        </>
      )}
    </div>
  );
}
