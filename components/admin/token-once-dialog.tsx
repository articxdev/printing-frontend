"use client";

import { AlertTriangle } from "lucide-react";

import { CopyButton } from "@/components/ui/copy-button";
import { Modal } from "@/components/ui/modal";
import { DownloadQrButton, QrCode } from "./qr-code";

export function TokenOnceDialog({
  open,
  title,
  token,
  kioskId,
  kioskName,
  onClose,
}: {
  open: boolean;
  title: string;
  token: string;
  kioskId: string;
  kioskName?: string;
  onClose: () => void;
}) {
  const kioskUrl = typeof window !== "undefined" ? `${window.location.origin}/machine/${kioskId}` : `/machine/${kioskId}`;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description="This token is shown only once. Paste it into the Pi agent config and keep it secret."
      size="md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-clay-200 bg-clay-50 p-4 text-sm text-clay-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          If you lose this token you will have to rotate it, and the current agent will stop working until it is updated.
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Agent token</p>
          <div className="flex items-center gap-2 rounded-2xl border border-brand-100 bg-brand-50/60 p-3">
            <code className="min-w-0 flex-1 break-all font-mono text-xs">{token}</code>
            <CopyButton value={token} />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Customer link &amp; QR</p>
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-gray-200 p-5 sm:flex-row">
            <QrCode value={kioskUrl} size={140} />
            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
              {kioskName && <p className="font-medium">{kioskName}</p>}
              <p className="break-all font-mono text-xs text-gray-600">{kioskUrl}</p>
              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                <CopyButton value={kioskUrl} label="Copy link" />
                <DownloadQrButton value={kioskUrl} filename={`${kioskId}-qr.png`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
