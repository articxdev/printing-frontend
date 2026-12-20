"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { TokenOnceDialog } from "./token-once-dialog";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import type { KioskCreated } from "@/lib/types";

export function CreateKioskDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [queueLimit, setQueueLimit] = useState("");
  const [created, setCreated] = useState<KioskCreated | null>(null);

  const create = useMutation({
    mutationFn: () =>
      api.createKiosk({
        name: name.trim(),
        location: location.trim(),
        ...(queueLimit.trim() ? { queue_limit: Number(queueLimit) } : {}),
      }),
    onSuccess: (res) => {
      setCreated(res);
      setName("");
      setLocation("");
      setQueueLimit("");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      onClose();
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate();
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title="Add a kiosk" description="You will get a one-time agent token and the customer QR link." size="sm">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Name" htmlFor="kiosk-name" required>
            <Input id="kiosk-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ground floor printer" autoFocus />
          </Field>
          <Field label="Location" htmlFor="kiosk-location" hint="Optional, shown in the admin dashboard.">
            <Input id="kiosk-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Main library, Bengaluru" />
          </Field>
          <Field label="Queue limit" htmlFor="kiosk-queue" hint="Optional. Overrides the global queue limit for this kiosk.">
            <Input id="kiosk-queue" type="number" min={1} max={100} value={queueLimit} onChange={(e) => setQueueLimit(e.target.value)} />
          </Field>
          <Button type="submit" fullWidth loading={create.isPending} disabled={!name.trim()}>
            Create kiosk
          </Button>
        </form>
      </Modal>
      {created && (
        <TokenOnceDialog
          open
          title="Kiosk created"
          token={created.token}
          kioskId={created.id}
          kioskName={created.name}
          onClose={() => {
            setCreated(null);
            onClose();
          }}
        />
      )}
    </>
  );
}
