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
      <Card className="flex items-center gap-3 p-5">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </Card>
    );
  }

  if (error || !status) {
    return (
      <Card className="flex items-start gap-3.5 border-clay-200 bg-clay-50 p-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-clay-700">
          <WifiOff className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <p className="font-display text-sm font-semibold text-clay-900">We cannot reach this kiosk right now</p>
          <p className="mt-1 text-sm leading-relaxed text-clay-800">Check your connection and refresh the page, or ask kiosk staff for help.</p>
        </div>
      </Card>
    );
  }

  if (!status.online) {
    return (
      <Card className="flex items-start gap-3.5 p-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
          <WifiOff className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-sm font-semibold">{status.name}</p>
            <Badge>Offline</Badge>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-gray-600">This kiosk is offline. Please try again in a few minutes or find another kiosk.</p>
        </div>
      </Card>
    );
  }

  if (status.paused) {
    return (
      <Card className="flex items-start gap-3.5 border-amber-200 bg-amber-50 p-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700">
          <Clock className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-sm font-semibold text-amber-950">{status.name}</p>
            <Badge tone="warning">Paused</Badge>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-amber-900">This kiosk is paused for maintenance. Please try again later.</p>
        </div>
      </Card>
    );
  }

  if (!status.ready) {
    const busy = status.reason === "queue_full";
    return (
      <Card className={busy ? "flex items-start gap-3.5 border-amber-200 bg-amber-50 p-5" : "flex items-start gap-3.5 border-clay-200 bg-clay-50 p-5"}>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ${busy ? "text-amber-700" : "text-clay-700"}`}>
          {busy ? <Clock className="h-4 w-4" aria-hidden /> : <Printer className="h-4 w-4" aria-hidden />}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className={`font-display text-sm font-semibold ${busy ? "text-amber-950" : "text-clay-900"}`}>{status.name}</p>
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
    <div className="pine-surface relative overflow-hidden px-5 py-4">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-brand-400/25 blur-2xl" />
      <div className="relative flex items-start gap-3.5">
        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-300 animate-pulse-dot" aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="font-display text-sm font-semibold text-white">{status.name}</p>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-200">
              {status.queue_length > 0 ? "In queue" : "Ready"}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-300">
            {status.queue_length > 0
              ? `${status.queue_length} job${status.queue_length === 1 ? "" : "s"} ahead · estimated wait ${minutesToWords(status.est_wait_min)}`
              : "Printer online and ready for your document."}
          </p>
        </div>
        <Printer className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden />
      </div>
    </div>
  );
}
