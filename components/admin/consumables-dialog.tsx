"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Droplets, Layers, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import type { KioskAdmin } from "@/lib/types";

export function ConsumablesDialog({
  kiosk,
  open,
  onClose,
}: {
  kiosk: KioskAdmin | null;
  open: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [sheets, setSheets] = useState("");
  const [capacity, setCapacity] = useState("");
  const [ink, setInk] = useState("");

  useEffect(() => {
    if (!open || !kiosk) return;
    setSheets(kiosk.paper_sheets !== null ? String(kiosk.paper_sheets) : "");
    setCapacity(kiosk.paper_capacity !== null ? String(kiosk.paper_capacity) : "");
    setInk(kiosk.ink_percent !== null ? String(kiosk.ink_percent) : "");
  }, [open, kiosk]);

  const save = useMutation({
    mutationFn: (refill: boolean) =>
      api.updateKioskConsumables(kiosk?.id ?? "", {
        ...(sheets.trim() !== "" ? { paper_sheets: Number(sheets) } : {}),
        ...(capacity.trim() !== "" ? { paper_capacity: Number(capacity) } : {}),
        ...(ink.trim() !== "" ? { ink_percent: Number(ink) } : {}),
        refill,
      }),
    onSuccess: () => {
      toast("Consumable levels updated.", "success");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      onClose();
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  function saveLevels(refill: boolean) {
    if (save.isPending) return;
    save.mutate(refill);
  }

  return (
    <Modal
      open={open}
      onClose={save.isPending ? () => {} : onClose}
      title="Paper & ink levels"
      description={`${kiosk?.name ?? ""} · ${kiosk?.id ?? ""}`}
      size="sm"
    >
      <form onSubmit={(e) => { e.preventDefault(); saveLevels(false); }} className="space-y-4">
        <p className="rounded-lg border border-brand-100 bg-brand-50 p-3 text-xs leading-relaxed text-brand-900">
          This printer does not report supplies automatically. Enter how many sheets and how much ink are loaded. CtrlP deducts
          them after every successful print (1% ink per ~20 B&W pages, 10 colour pages) and blocks the kiosk at zero.
        </p>
        <Field label="Paper capacity (sheets)" htmlFor="cap" hint="Optional, used by Refill.">
          <Input id="cap" type="number" min={1} max={100000} value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sheets left" htmlFor="sheets">
            <Input id="sheets" type="number" min={0} max={100000} value={sheets} onChange={(e) => setSheets(e.target.value)} />
          </Field>
          <Field label="Ink left (%)" htmlFor="ink">
            <Input id="ink" type="number" min={0} max={100} value={ink} onChange={(e) => setInk(e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button type="button" variant="secondary" loading={save.isPending} onClick={onClose} className="sm:flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending} className="sm:flex-1">
            <Layers className="h-4 w-4" /> Save levels
          </Button>
        </div>
        <Button
          type="button"
          variant="success"
          fullWidth
          disabled={save.isPending || (!capacity.trim() && sheets.trim() === "")}
          loading={save.isPending}
          onClick={() => saveLevels(true)}
        >
          <RotateCcw className="h-4 w-4" /> Refill (full capacity + 100% ink)
        </Button>
      </form>
    </Modal>
  );
}
