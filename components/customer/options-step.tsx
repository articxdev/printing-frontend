"use client";

import { Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/errors";
import { formatRupees } from "@/lib/format";
import { validatePageRange } from "@/lib/page-range";
import { useDebounced } from "@/lib/use-debounce";

export interface QuoteSummary {
  copies: number;
  color: boolean;
  pageRange: string;
  pagesSelected: number;
  amountPaise: number;
}

export function OptionsStep({
  order,
  initial,
  onContinue,
}: {
  order: { orderId: string; token: string; filename: string; pages: number };
  initial?: Partial<QuoteSummary>;
  onContinue: (summary: QuoteSummary) => void;
}) {
  const [copies, setCopies] = useState(initial?.copies ?? 1);
  const [color, setColor] = useState(initial?.color ?? false);
  const [rangeMode, setRangeMode] = useState<"all" | "custom">(initial?.pageRange ? "custom" : "all");
  const [customRange, setCustomRange] = useState(initial?.pageRange ?? "");

  const rangeCheck = useMemo(
    () => (rangeMode === "all" ? { ok: true as const, pages: order.pages } : validatePageRange(customRange, order.pages)),
    [rangeMode, customRange, order.pages],
  );

  const rangeValue = rangeMode === "all" ? "" : customRange.trim();
  const key = `${copies}|${color}|${rangeValue}`;
  const debouncedKey = useDebounced(key, 450);
  const settled = debouncedKey === key && rangeCheck.ok;

  const quote = useQuery({
    queryKey: ["quote", order.orderId, debouncedKey],
    queryFn: () => api.quote(order.orderId, { token: order.token, copies, color, page_range: rangeValue }),
    enabled: settled,
    retry: false,
    staleTime: 60_000,
  });

  const price = quote.data?.amount_paise;
  const pagesSelected = quote.data?.pages_selected;
  const readyToContinue = settled && !!quote.data && !quote.isFetching;

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Print options</h2>
        <p className="text-sm text-gray-600">
          {order.filename} · {order.pages} page{order.pages === 1 ? "" : "s"}
        </p>
      </div>

      <div className="space-y-1.5">
        <span className="text-sm font-medium text-gray-800">Copies</span>
        <div className="flex items-center gap-3">
          <Button type="button" variant="secondary" size="sm" aria-label="Fewer copies" onClick={() => setCopies((c) => Math.max(1, c - 1))} disabled={copies <= 1}>
            <Minus className="h-4 w-4" />
          </Button>
          <Input
            type="number"
            min={1}
            max={20}
            value={copies}
            aria-label="Number of copies"
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) setCopies(Math.min(20, Math.max(1, Math.round(n))));
            }}
            className="w-20 text-center"
          />
          <Button type="button" variant="secondary" size="sm" aria-label="More copies" onClick={() => setCopies((c) => Math.min(20, c + 1))} disabled={copies >= 20}>
            <Plus className="h-4 w-4" />
          </Button>
          <span className="text-xs text-gray-500">max 20</span>
        </div>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-gray-800">Colour</legend>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: false, label: "Black & white" },
            { value: true, label: "Colour" },
          ].map((opt) => (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => setColor(opt.value)}
              aria-pressed={color === opt.value}
              className={cn(
                "tap-target rounded-lg border px-3 py-3 text-sm font-medium",
                color === opt.value ? "border-brand-700 bg-brand-50 text-brand-800" : "border-gray-300 bg-white text-gray-700",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-gray-800">Pages</legend>
        <div className="flex gap-2">
          {[
            { value: "all" as const, label: "All pages" },
            { value: "custom" as const, label: "Custom range" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRangeMode(opt.value)}
              aria-pressed={rangeMode === opt.value}
              className={cn(
                "tap-target flex-1 rounded-lg border px-3 py-2.5 text-sm font-medium",
                rangeMode === opt.value ? "border-brand-700 bg-brand-50 text-brand-800" : "border-gray-300 bg-white text-gray-700",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {rangeMode === "custom" && (
          <div>
            <Input
              value={customRange}
              onChange={(e) => setCustomRange(e.target.value)}
              placeholder="e.g. 1-3,5"
              aria-label="Page range"
              inputMode="numeric"
            />
            {!rangeCheck.ok && customRange.trim() !== "" && <p className="mt-1 text-xs text-red-600">{rangeCheck.error}</p>}
            <p className="mt-1 text-xs text-gray-500">Use commas and hyphens, for example 1-3,5. Leave blank for all pages.</p>
          </div>
        )}
      </fieldset>

      <div className="rounded-xl border border-brand-100 bg-brand-50 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-brand-900">Total</span>
          <span className="text-2xl font-bold text-brand-900" aria-live="polite">
            {quote.isFetching || !settled ? <Spinner className="h-5 w-5" /> : price !== undefined ? formatRupees(price) : "—"}
          </span>
        </div>
        <p className="mt-0.5 text-right text-xs text-brand-800">
          {pagesSelected !== undefined ? `${pagesSelected} page${pagesSelected === 1 ? "" : "s"} × ${copies} cop${copies === 1 ? "y" : "ies"} · ${color ? "colour" : "B&W"}` : "Price updates as you change options"}
        </p>
      </div>

      {quote.error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {quote.error instanceof ApiError ? errorMessage(quote.error) : "Could not get a price. Please try again."}
        </p>
      )}

      <Button
        size="lg"
        fullWidth
        disabled={!readyToContinue}
        onClick={() => {
          if (price === undefined || pagesSelected === undefined) return;
          onContinue({ copies, color, pageRange: rangeValue, pagesSelected, amountPaise: price });
        }}
      >
        Continue to payment
      </Button>
    </Card>
  );
}
