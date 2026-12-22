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
import { PdfPreview } from "./pdf-preview";

export interface QuoteSummary {
  copies: number;
  color: boolean;
  pageRange: string;
  pagesSelected: number;
  amountPaise: number;
}

export function OptionsStep({
  order,
  file,
  initial,
  onContinue,
}: {
  order: { orderId: string; token: string; filename: string; pages: number };
  file?: File | null;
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

  const optionClass = (selected: boolean) =>
    cn(
      "tap-target rounded-xl border px-3 py-3 text-sm font-semibold",
      selected
        ? "border-brand-600 bg-brand-600 text-white shadow-glow"
        : "border-gray-300 bg-sheet text-gray-700 hover:border-brand-400 hover:bg-brand-50/40",
    );

  return (
    <Card className="animate-fade-up space-y-6">
      <div className="border-b border-gray-200/80 pb-5">
        <p className="eyebrow">02 / Specification</p>
        <h2 className="mt-1.5 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-pine-900">Print options</h2>
        <p className="mt-1.5 truncate text-sm text-gray-600">
          <span className="font-medium text-ink">{order.filename}</span> · {order.pages} page{order.pages === 1 ? "" : "s"}
        </p>
      </div>

      <PdfPreview file={file ?? null} defaultOpen />

      <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-5">
        <span className="text-sm font-medium text-ink">Copies</span>
        <div className="flex items-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" aria-label="Fewer copies" onClick={() => setCopies((c) => Math.max(1, c - 1))} disabled={copies <= 1} className="h-11 w-11 rounded-lg p-0">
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
            className="h-11 w-16 text-center font-semibold tabular"
          />
          <Button type="button" variant="secondary" size="sm" aria-label="More copies" onClick={() => setCopies((c) => Math.min(20, c + 1))} disabled={copies >= 20} className="h-11 w-11 rounded-lg p-0">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-medium text-ink">Colour</legend>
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
              className={optionClass(color === opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-medium text-ink">Pages</legend>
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
              className={cn(optionClass(rangeMode === opt.value), "flex-1")}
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
            {!rangeCheck.ok && customRange.trim() !== "" && <p className="mt-2 text-xs font-medium text-clay-700">{rangeCheck.error}</p>}
            <p className="mt-2 text-xs leading-relaxed text-gray-500">Use commas and hyphens, for example 1-3,5. Leave blank for all pages.</p>
          </div>
        )}
      </fieldset>

      <div className="rounded-2xl bg-pine-900 px-5 py-4 text-white shadow-card">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300">Total</span>
          <span className="text-3xl font-semibold tabular tracking-[-0.04em] text-white" aria-live="polite">
            {quote.isFetching || !settled ? <Spinner className="h-5 w-5" /> : price !== undefined ? formatRupees(price) : "—"}
          </span>
        </div>
        <p className="mt-1 text-right text-xs text-gray-400">
          {pagesSelected !== undefined ? `${pagesSelected} page${pagesSelected === 1 ? "" : "s"} × ${copies} cop${copies === 1 ? "y" : "ies"} · ${color ? "colour" : "B&W"}` : "Price updates as you change options"}
        </p>
      </div>

      {quote.error && (
        <p role="alert" className="rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">
          {quote.error instanceof ApiError ? errorMessage(quote.error) : "Could not get a price. Please try again."}
        </p>
      )}

      <div className="sticky bottom-3 z-20 -mx-1 rounded-lg border border-gray-300 bg-sheet/90 p-2 shadow-lift backdrop-blur-xl sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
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
      </div>
    </Card>
  );
}
