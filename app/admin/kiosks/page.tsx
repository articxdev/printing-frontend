"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import { CreateKioskDialog } from "@/components/admin/create-kiosk-dialog";
import { KioskCard } from "@/components/admin/kiosk-card";
import { KioskDetailDialog } from "@/components/admin/kiosk-detail-dialog";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { CardSkeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";

export default function AdminKiosksPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const kiosks = useQuery({ queryKey: ["admin", "kiosks"], queryFn: api.kiosks, refetchInterval: 30_000 });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Kiosks</h1>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Add kiosk
        </Button>
      </div>

      {kiosks.isError && <ErrorBanner message={errorMessage(kiosks.error)} onRetry={() => kiosks.refetch()} />}

      {kiosks.isLoading && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      )}

      {kiosks.data && kiosks.data.items.length === 0 && (
        <EmptyState
          title="No kiosks yet"
          description="Add your first kiosk to get an agent token and a customer QR code."
          action={<Button onClick={() => setCreateOpen(true)}>Add kiosk</Button>}
        />
      )}

      {kiosks.data && kiosks.data.items.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {kiosks.data.items.map((k) => (
            <KioskCard key={k.id} kiosk={k} onView={setViewId} />
          ))}
        </div>
      )}

      <CreateKioskDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      <KioskDetailDialog kioskId={viewId} onClose={() => setViewId(null)} />
    </div>
  );
}
