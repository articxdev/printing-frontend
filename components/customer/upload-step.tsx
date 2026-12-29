"use client";

import { FileText, Upload, X } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatBytes } from "@/lib/format";
import { uploadPdf } from "@/lib/upload";
import { PdfPreview } from "./pdf-preview";

export interface UploadedOrder {
  orderId: string;
  token: string;
  filename: string;
  pages: number;
}

const MAX_BYTES = 20 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = /\.(pdf|png|jpe?g)$/i;

export function UploadStep({
  kioskId,
  onReady,
  onAccessRequired,
}: {
  kioskId: string;
  onReady: (order: UploadedOrder, file: File) => void;
  onAccessRequired: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<(() => void) | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pick(e: ChangeEvent<HTMLInputElement>) {
    setError(null);
    const selected = e.target.files?.[0] ?? null;
    if (!selected) return;
    if (!ACCEPTED_EXTENSIONS.test(selected.name)) {
      setFile(null);
      setError("Only PDF, PNG and JPEG files can be printed. Please choose a supported file.");
      return;
    }
    if (selected.size > MAX_BYTES) {
      setFile(null);
      setError(`That file is ${formatBytes(selected.size)}. The limit is 20 MB.`);
      return;
    }
    setFile(selected);
  }

  async function upload() {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    setProgress(0);
    try {
      const created = await api.createOrder({ kiosk_id: kioskId, filename: file.name, size: file.size });
      const handle = uploadPdf(created.upload_url, file, setProgress);
      abortRef.current = handle.abort;
      await handle.promise;
      setChecking(true);
      const { pages } = await api.fileReady(created.order_id, created.token);
      onReady({ orderId: created.order_id, token: created.token, filename: file.name, pages }, file);
    } catch (e) {
      if (e instanceof ApiError && e.isAccessRequired) {
        onAccessRequired();
      } else if (e instanceof DOMException && e.name === "AbortError") {
        setError(null);
      } else {
        setError(errorMessage(e));
      }
    } finally {
      abortRef.current = null;
      setChecking(false);
      setBusy(false);
    }
  }

  function cancel() {
    abortRef.current?.();
    abortRef.current = null;
    setBusy(false);
    setProgress(0);
  }

  return (
    <Card className="animate-fade-up space-y-5">
      <div className="border-b border-gray-200/80 pb-5">
        <p className="eyebrow">01 / Document</p>
        <h2 className="mt-1.5 text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-pine-900">Upload your file</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600">PDF, PNG or JPEG, up to 20 MB. Images print as one A4 page. Your file is deleted after printing.</p>
      </div>

      <input ref={inputRef} type="file" accept="application/pdf,.pdf,image/png,.png,image/jpeg,.jpg,.jpeg" className="sr-only" onChange={pick} aria-label="Choose a PDF, PNG or JPEG file" />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="group flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-300 bg-gradient-to-b from-brand-50/70 to-gray-50/60 px-5 py-10 text-center hover:border-brand-500 hover:from-brand-50 disabled:opacity-60"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pine-900 text-brand-300 shadow-glow transition-transform group-hover:-translate-y-0.5">
          <Upload className="h-5 w-5" aria-hidden />
        </span>
        <span className="text-sm font-semibold text-pine-900">{file ? "Choose a different file" : "Tap to choose a file"}</span>
        <span className="text-xs text-gray-500">PDF, PNG or JPEG · max 20 MB</span>
      </button>

      {file && (
        <div className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-3.5">
          <FileText className="h-5 w-5 shrink-0 text-brand-700" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
            <p className="text-xs tabular text-gray-500">{formatBytes(file.size)}</p>
          </div>
          {!busy && (
            <button type="button" aria-label="Remove file" onClick={() => setFile(null)} className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      <PdfPreview file={file} />

      {busy && (
        <div className="space-y-2.5 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-ink">
            <span>{checking ? "Checking your PDF…" : `Uploading… ${progress}%`}</span>
            <button type="button" onClick={cancel} className="font-semibold text-clay-700 underline underline-offset-4">
              Cancel
            </button>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuenow={checking ? 100 : progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-brand-600 transition-[width] duration-200" style={{ width: `${checking ? 100 : progress}%` }} />
          </div>
        </div>
      )}

      {error && <p role="alert" className="rounded-lg border border-clay-200 bg-clay-50 p-3.5 text-sm text-clay-800">{error}</p>}

      <div className="sticky bottom-3 z-20 -mx-1 rounded-lg border border-gray-300 bg-sheet/90 p-2 shadow-lift backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
        <Button onClick={upload} disabled={!file || busy} loading={busy} size="lg" fullWidth>
          Continue
        </Button>
      </div>
    </Card>
  );
}
