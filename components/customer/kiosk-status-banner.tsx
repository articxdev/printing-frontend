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
      <Card className="flex items-center gap-4">
        <Skeleton className="h-11 w-11 rounded-full" />
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </Card>
    );
  }

  if (error || !status) {
    return (
      <Card className="flex items-start gap-4 border-clay-200 bg-clay-50">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-clay-700">
          <WifiOff className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="font-semibold text-clay-900">We cannot reach this kiosk right now</p>
          <p className="mt-1 text-sm leading-relaxed text-clay-800">Check your connection and refresh the page, or ask kiosk staff for help.</p>
        </div>
      </Card>
    );
  }

  if (!status.online) {
    return (
      <Card className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
          <WifiOff className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{status.name}</p>
            <Badge>Offline</Badge>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-gray-600">This kiosk is offline. Please try again in a few minutes or find another kiosk.</p>
        </div>
      </Card>
    );
  }

  if (status.paused) {
    return (
      <Card className="flex items-start gap-4 border-amber-200 bg-amber-50">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700">
          <Clock className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-amber-950">{status.name}</p>
            <Badge tone="warning">Paused</Badge>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-amber-800">This kiosk is paused for maintenance. Please try again later.</p>
        </div>
      </Card>
    );
  }

  if (!status.ready) {
    const busy = status.reason === "queue_full";
    return (
      <Card className={busy ? "flex items-start gap-4 border-amber-200 bg-amber-50" : "flex items-start gap-4 border-clay-200 bg-clay-50"}>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white ${busy ? "text-amber-700" : "text-clay-700"}`}>
          {busy ? <Clock className="h-5 w-5" aria-hidden /> : <Printer className="h-5 w-5" aria-hidden />}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className={`font-semibold ${busy ? "text-amber-950" : "text-clay-900"}`}>{status.name}</p>
            <Badge tone={busy ? "warning" : "danger"}>{busy ? "Busy" : "Needs attention"}</Badge>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">
            {status.message || "This kiosk cannot take new orders right now. Please try again shortly."}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex items-start gap-4 border-brand-200 bg-gradient-to-br from-brand-50 to-white">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-soft">
        <Printer className="h-5 w-5" aria-hidden />
      </span>
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-brand-950">{status.name}</p>
          <Badge tone={status.queue_length > 0 ? "warning" : "success"}>
            {status.queue_length > 0 ? "Busy" : "Ready to print"}
          </Badge>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-brand-800">
          {status.queue_length > 0
            ? `${status.queue_length} job${status.queue_length === 1 ? "" : "s"} in the queue · estimated wait ${minutesToWords(status.est_wait_min)}`
            : "The printer is ready. Upload your PDF to start."}
        </p>
      </div>
    </Card>
  );
}
