"use client";

import { Clock, Printer, WifiOff } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { minutesToWords } from "@/lib/format";
import type { KioskStatus } from "@/lib/types";

export function KioskStatusBanner({ status, loading, error }: { status?: KioskStatus; loading: boolean; error?: string | null }) {
  if (loading) {
    return (
      <Card className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </Card>
    );
  }

  if (error || !status) {
    return (
      <Card className="flex items-start gap-3 border-red-200 bg-red-50">
        <WifiOff className="mt-0.5 h-5 w-5 text-red-600" aria-hidden />
        <div>
          <p className="font-medium text-red-800">We cannot reach this kiosk right now</p>
          <p className="text-sm text-red-700">Check your connection and refresh the page, or ask kiosk staff for help.</p>
        </div>
      </Card>
    );
  }

  if (!status.online) {
    return (
      <Card className="flex items-start gap-3 border-gray-300 bg-gray-50">
        <WifiOff className="mt-0.5 h-5 w-5 text-gray-500" aria-hidden />
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium">{status.name}</p>
            <Badge>Offline</Badge>
          </div>
          <p className="text-sm text-gray-600">This kiosk is offline. Please try again in a few minutes or find another kiosk.</p>
        </div>
      </Card>
    );
  }

  if (status.paused) {
    return (
      <Card className="flex items-start gap-3 border-amber-200 bg-amber-50">
        <Clock className="mt-0.5 h-5 w-5 text-amber-700" aria-hidden />
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium">{status.name}</p>
            <Badge tone="warning">Paused</Badge>
          </div>
          <p className="text-sm text-amber-800">This kiosk is paused for maintenance. Please try again later.</p>
        </div>
      </Card>
    );
  }

  if (!status.ready) {
    const busy = status.reason === "queue_full";
    return (
      <Card className={busy ? "flex items-start gap-3 border-amber-200 bg-amber-50" : "flex items-start gap-3 border-red-200 bg-red-50"}>
        {busy ? <Clock className="mt-0.5 h-5 w-5 text-amber-700" aria-hidden /> : <Printer className="mt-0.5 h-5 w-5 text-red-600" aria-hidden />}
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium">{status.name}</p>
            <Badge tone={busy ? "warning" : "danger"}>{busy ? "Busy" : "Needs attention"}</Badge>
          </div>
          <p className="text-sm text-gray-700">
            {status.message || "This kiosk cannot take new orders right now. Please try again shortly."}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex items-start gap-3 border-emerald-200 bg-emerald-50">
      <Printer className="mt-0.5 h-5 w-5 text-emerald-700" aria-hidden />
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{status.name}</p>
          <Badge tone={status.queue_length > 0 ? "warning" : "success"}>
            {status.queue_length > 0 ? "Busy" : "Ready to print"}
          </Badge>
        </div>
        <p className="text-sm text-emerald-800">
          {status.queue_length > 0
            ? `${status.queue_length} job${status.queue_length === 1 ? "" : "s"} in the queue · estimated wait ${minutesToWords(status.est_wait_min)}`
            : "The printer is ready. Upload your PDF to start."}
        </p>
      </div>
    </Card>
  );
}
