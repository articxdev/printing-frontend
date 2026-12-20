"use client";

import { FileText, Upload, X } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatBytes } from "@/lib/format";
import { uploadPdf } from "@/lib/upload";

export interface UploadedOrder {
  orderId: string;
  token: string;
  filename: string;
  pages: number;
}

const MAX_BYTES = 20 * 1024 * 1024;

export function UploadStep({
  kioskId,
  onReady,
  onAccessRequired,
}: {
  kioskId: string;
  onReady: (order: UploadedOrder) => void;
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
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Only PDF files can be printed. Please choose a PDF.");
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
      onReady({ orderId: created.order_id, token: created.token, filename: file.name, pages });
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
    <Card className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Upload your PDF</h2>
        <p className="text-sm text-gray-600">One PDF, up to 20 MB. Your file is deleted after printing.</p>
      </div>

      <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={pick} aria-label="Choose a PDF file" />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center transition-colors hover:border-brand-500 hover:bg-brand-50 disabled:opacity-60"
      >
        <Upload className="h-8 w-8 text-brand-700" aria-hidden />
        <span className="text-sm font-medium text-gray-800">{file ? "Choose a different file" : "Tap to choose a PDF"}</span>
        <span className="text-xs text-gray-500">PDF only · max 20 MB</span>
      </button>

      {file && (
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
          <FileText className="h-6 w-6 shrink-0 text-brand-700" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-gray-500">{formatBytes(file.size)}</p>
          </div>
          {!busy && (
            <button type="button" aria-label="Remove file" onClick={() => setFile(null)} className="rounded p-1 text-gray-500 hover:bg-gray-100">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      )}

      {busy && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-600">
            <span>{checking ? "Checking your PDF…" : `Uploading… ${progress}%`}</span>
            <button type="button" onClick={cancel} className="font-medium text-red-600 underline">
              Cancel
            </button>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuenow={checking ? 100 : progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-brand-700 transition-[width] duration-200" style={{ width: `${checking ? 100 : progress}%` }} />
          </div>
        </div>
      )}

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <Button onClick={upload} disabled={!file || busy} loading={busy} size="lg" fullWidth>
        Continue
      </Button>
    </Card>
  );
}
