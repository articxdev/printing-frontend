"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import { OrderDrawer } from "@/components/admin/order-drawer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input, Select } from "@/components/ui/input";
import { TableSkeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatRupees } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = [
  "CREATED",
  "READY",
  "PAYMENT_PENDING",
  "QUEUED",
  "PRINTING",
  "DONE",
  "FAILED",
  "STALE",
  "REFUND_INITIATED",
  "REFUNDED",
  "EXPIRED",
  "CANCELLED",
];

interface Filters {
  status: string;
  kiosk_id: string;
  q: string;
  from: string;
  to: string;
}

const EMPTY: Filters = { status: "", kiosk_id: "", q: "", from: "", to: "" };

export default function AdminOrdersPage() {
  const [draft, setDraft] = useState<Filters>(EMPTY);
  const [applied, setApplied] = useState<Filters>(EMPTY);
  const [page, setPage] = useState(1);
  const [viewId, setViewId] = useState<string | null>(null);

  const kiosks = useQuery({ queryKey: ["admin", "kiosks"], queryFn: api.kiosks });
  const orders = useQuery({
    queryKey: ["admin", "orders", applied, page],
    queryFn: () => api.orders({ ...applied, page, page_size: 25 }),
  });

  function apply(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setApplied(draft);
  }

  function reset() {
    setDraft(EMPTY);
    setApplied(EMPTY);
    setPage(1);
  }

  const total = orders.data?.total ?? 0;
  const pageSize = orders.data?.page_size ?? 25;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Orders</h1>

      <Card>
        <form onSubmit={apply} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select aria-label="Status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
          <Select aria-label="Kiosk" value={draft.kiosk_id} onChange={(e) => setDraft({ ...draft, kiosk_id: e.target.value })}>
            <option value="">All kiosks</option>
            {(kiosks.data?.items ?? []).map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </Select>
          <Input type="date" aria-label="From date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          <Input type="date" aria-label="To date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          <div className="flex gap-2">
            <Input
              placeholder="Order ID"
              aria-label="Search by order ID"
              value={draft.q}
              onChange={(e) => setDraft({ ...draft, q: e.target.value })}
              className="min-w-0"
            />
            <Button type="submit" size="md" aria-label="Search">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <Button type="button" variant="ghost" size="sm" onClick={reset}>
              Reset filters
            </Button>
          </div>
        </form>
      </Card>

      {orders.isError && <ErrorBanner message={errorMessage(orders.error)} onRetry={() => orders.refetch()} />}

      <Card className="overflow-hidden p-0">
        {orders.isLoading ? (
          <div className="p-4">
            <TableSkeleton />
          </div>
        ) : !orders.data || orders.data.items.length === 0 ? (
          <div className="p-4">
            <EmptyState title="No orders match" description="Try clearing the filters." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-brand-50/60 text-xs uppercase tracking-wide text-brand-800">
                <tr>
                  <th scope="col" className="px-4 py-2.5">Order</th>
                  <th scope="col" className="px-4 py-2.5">Status</th>
                  <th scope="col" className="hidden px-4 py-2.5 md:table-cell">Kiosk</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Amount</th>
                  <th scope="col" className="hidden px-4 py-2.5 sm:table-cell">Pages</th>
                  <th scope="col" className="hidden px-4 py-2.5 lg:table-cell">Created</th>
                  <th scope="col" className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.data.items.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-brand-50/60">
                    <td className="selectable px-4 py-2.5 font-mono text-xs">{o.id}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={o.status} /></td>
                    <td className="hidden px-4 py-2.5 text-gray-600 md:table-cell">{o.kiosk_id}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatRupees(o.amount_paise)}</td>
                    <td className="hidden px-4 py-2.5 tabular-nums sm:table-cell">{o.pages_selected ?? o.pages ?? "—"}</td>
                    <td className="hidden px-4 py-2.5 text-gray-500 lg:table-cell">{formatDateTime(o.created_at)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Button size="sm" variant="ghost" onClick={() => setViewId(o.id)}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">
          {total} order{total === 1 ? "" : "s"} · page {page} of {pages}
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Previous
          </Button>
          <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>

      <OrderDrawer orderId={viewId} onClose={() => setViewId(null)} />
    </div>
  );
}
