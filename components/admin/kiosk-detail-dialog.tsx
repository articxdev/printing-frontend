"use client";

import { Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { ConsumablesDialog } from "./consumables-dialog";
import { InkBars } from "./ink-bars";
import { OrderDrawer } from "./order-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, KioskStatusBadge } from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatRupees, timeAgo } from "@/lib/format";

export function KioskDetailDialog({ kioskId, onClose }: { kioskId: string | null; onClose: () => void }) {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [showConsumables, setShowConsumables] = useState(false);
  const detail = useQuery({
    queryKey: ["admin", "kiosk", kioskId],
    queryFn: () => api.kioskDetail(kioskId as string),
    enabled: Boolean(kioskId),
  });

  if (orderId) {
    return (
      <OrderDrawer
        orderId={orderId}
        onClose={() => {
          setOrderId(null);
        }}
      />
    );
  }

  const k = detail.data;

  return (
    <Modal open={Boolean(kioskId)} onClose={onClose} title={k?.name ?? "Kiosk"} description={k?.id} size="lg">
      {detail.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}
      {detail.isError && <p className="rounded-2xl border border-clay-200 bg-clay-50 p-4 text-sm text-clay-800">{errorMessage(detail.error)}</p>}
      {k && (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <KioskStatusBadge online={k.online} paused={k.status === "paused"} printerOk={k.printer_ok} />
            {k.fault_hold && <Badge tone="danger">Holding jobs after a fault</Badge>}
            <Badge tone="neutral">Queue {k.queue_length}</Badge>
            <a
              href={api.kioskExportUrl(k.id)}
              download
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl border border-gray-200 bg-sheet px-3.5 text-xs font-semibold text-brand-800 shadow-soft hover:bg-brand-50"
            >
              <Download className="h-4 w-4" /> Export all data (Excel)
            </a>
            <Button size="sm" variant="secondary" onClick={() => setShowConsumables(true)}>Paper &amp; ink</Button>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-gray-200 p-4 sm:grid-cols-3">
            {[
              ["Location", k.location || "—"],
              ["Printer", k.printer_state ?? "unknown"],
              ["Paper", k.paper_state ?? "unknown"],
              ["Last heartbeat", timeAgo(k.last_heartbeat)],
              ["Agent version", k.agent_version || "unknown"],
              ["Temperature", k.temperature !== null ? `${k.temperature} °C` : "—"],
              ["Disk free", k.disk_free_mb !== null ? `${k.disk_free_mb} MB` : "—"],
              ["Queue limit", k.queue_limit ? String(k.queue_limit) : "global"],
              ["Paper sheets left", k.paper_sheets !== null ? `${k.paper_sheets}${k.paper_capacity ? ` / ${k.paper_capacity}` : ""}` : "not tracked"],
              ["Ink left", k.ink_percent !== null ? `${k.ink_percent}%` : "not tracked"],
              ["Supplies updated", formatDateTime(k.consumables_updated_at)],
              ["Created", formatDateTime(k.created_at)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>

          <InkBars ink={k.ink_levels} />

          <section>
            <h3 className="mb-2 font-semibold">Recent errors</h3>
            {k.recent_errors.length === 0 ? (
              <p className="text-gray-500">No print errors recorded.</p>
            ) : (
              <ul className="divide-y rounded-lg border">
                {k.recent_errors.map((e, i) => (
                  <li key={i} className="p-2.5">
                    <p className="font-mono text-xs text-gray-500">
                      {e.order_id} · {formatDateTime(e.at)}
                    </p>
                    <p className="text-clay-700">{e.error ?? "Unknown error"}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="mb-2 font-semibold">Recent orders</h3>
            {k.recent_orders.length === 0 ? (
              <p className="text-gray-500">No orders yet.</p>
            ) : (
              <ul className="divide-y rounded-lg border">
                {k.recent_orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 p-2.5">
                    <div className="min-w-0">
                      <p className="selectable truncate font-mono text-xs">{o.id}</p>
                      <p className="text-xs text-gray-500">
                        {formatRupees(o.amount_paise)} · {formatDateTime(o.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={o.status} />
                      <Button size="sm" variant="ghost" onClick={() => setOrderId(o.id)}>
                        Open
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="mb-2 font-semibold">Recent events</h3>
            {k.recent_events.length === 0 ? (
              <p className="text-gray-500">No events.</p>
            ) : (
              <ul className="space-y-1 text-xs">
                {k.recent_events.map((e, i) => (
                  <li key={i} className="flex flex-wrap gap-x-2 text-gray-600">
                    <span className="font-medium text-gray-800">{e.type}</span>
                    <span>{e.actor ?? "system"}</span>
                    <span>{formatDateTime(e.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      <ConsumablesDialog
        kiosk={detail.data ?? null}
        open={showConsumables}
        onClose={() => setShowConsumables(false)}
      />
    </Modal>
  );
}
