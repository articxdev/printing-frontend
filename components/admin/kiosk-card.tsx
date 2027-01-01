"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, Eye, Pause, Play, RotateCw } from "lucide-react";
import { useState } from "react";

import { ConsumablesDialog } from "./consumables-dialog";
import { ConfirmDialog } from "./confirm-dialog";
import { InkBars } from "./ink-bars";
import { TokenOnceDialog } from "./token-once-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KioskStatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { timeAgo } from "@/lib/format";
import type { KioskAdmin } from "@/lib/types";

export function KioskCard({ kiosk, onView }: { kiosk: KioskAdmin; onView: (id: string) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [confirmRotate, setConfirmRotate] = useState(false);
  const [showConsumables, setShowConsumables] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin"] });

  const toggle = useMutation({
    mutationFn: () => (kiosk.status === "paused" ? api.resumeKiosk(kiosk.id) : api.pauseKiosk(kiosk.id)),
    onSuccess: (res) => {
      toast(kiosk.status === "paused" ? "Kiosk resumed." : "Kiosk paused.", "success");
      void res;
      invalidate();
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  const rotate = useMutation({
    mutationFn: () => api.rotateKioskToken(kiosk.id),
    onSuccess: (res) => {
      setConfirmRotate(false);
      setNewToken(res.token);
      invalidate();
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  const heartbeatStale =
    !kiosk.last_heartbeat || Date.now() - new Date(kiosk.last_heartbeat).getTime() > 2 * 60_000;

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">{kiosk.name}</p>
          <p className="truncate text-xs text-gray-500">
            {kiosk.location || "No location"} · <span className="font-mono">{kiosk.id}</span>
          </p>
        </div>
        <KioskStatusBadge online={kiosk.online} paused={kiosk.status === "paused"} printerOk={kiosk.printer_ok} />
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        <div>
          <dt className="text-gray-500">Printer</dt>
          <dd className="font-medium capitalize">{kiosk.printer_state ?? "unknown"}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Paper</dt>
          <dd className="font-medium capitalize">{kiosk.paper_state ?? "unknown"}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Queue</dt>
          <dd className="font-medium">
            {kiosk.queue_length}
            {kiosk.queue_limit ? ` / ${kiosk.queue_limit}` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Agent</dt>
          <dd className="font-medium">{kiosk.agent_version || "unknown"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-gray-500">Last heartbeat</dt>
          <dd className={heartbeatStale ? "font-semibold text-clay-700" : "font-medium text-ink"}>
            {timeAgo(kiosk.last_heartbeat)}
            {heartbeatStale && kiosk.last_heartbeat ? " · stale" : ""}
          </dd>
        </div>
      </dl>

      <InkBars ink={kiosk.ink_levels} />

      {(kiosk.paper_sheets !== null || kiosk.ink_percent !== null) && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/70 px-3 py-2 text-xs">
          {kiosk.paper_sheets !== null && (
            <span className={kiosk.paper_sheets <= 20 ? "font-semibold text-clay-700" : "font-medium text-brand-900"}>
              Paper: {kiosk.paper_sheets}{kiosk.paper_capacity ? ` / ${kiosk.paper_capacity}` : ""} sheets
            </span>
          )}
          {kiosk.ink_percent !== null && (
            <span className={kiosk.ink_percent <= 15 ? "font-semibold text-clay-700" : "font-medium text-brand-900"}>
              Ink: {kiosk.ink_percent}%
            </span>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
        <Button size="sm" variant="secondary" onClick={() => onView(kiosk.id)}>
          <Eye className="h-4 w-4" /> View
        </Button>
        <Button size="sm" variant={kiosk.status === "paused" ? "success" : "secondary"} onClick={() => toggle.mutate()} loading={toggle.isPending}>
          {kiosk.status === "paused" ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          {kiosk.status === "paused" ? "Resume" : "Pause"}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setShowConsumables(true)}>
          Paper &amp; ink
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirmRotate(true)}>
          <RotateCw className="h-4 w-4" /> Rotate token
        </Button>
        <a
          href={api.kioskExportUrl(kiosk.id)}
          download
          className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium text-brand-800 hover:bg-brand-50"
          title="Download all data for this kiosk as an Excel workbook"
        >
          <Download className="h-4 w-4" /> Export Excel
        </a>
      </div>

      <ConsumablesDialog kiosk={kiosk} open={showConsumables} onClose={() => setShowConsumables(false)} />
      <ConfirmDialog
        open={confirmRotate}
        title="Rotate the kiosk token?"
        description={`The Pi agent for ${kiosk.name} will stop working until you put the new token in its config. Do this only while you can access the Pi.`}
        confirmLabel="Rotate token"
        tone="danger"
        loading={rotate.isPending}
        onConfirm={() => rotate.mutate()}
        onClose={() => setConfirmRotate(false)}
      />
      {newToken && (
        <TokenOnceDialog
          open
          title="New kiosk token"
          token={newToken}
          kioskId={kiosk.id}
          kioskName={kiosk.name}
          onClose={() => setNewToken(null)}
        />
      )}
    </Card>
  );
}
