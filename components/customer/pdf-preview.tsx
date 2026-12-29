"use client";

import { Eye, EyeOff, ExternalLink } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";

/**
 * Preview of the file the customer selected, rendered by the browser's built-in
 * viewer from a local blob URL. Nothing is uploaded for this, and the URL is
 * revoked as soon as the file changes or the component unmounts.
 */
export function PdfPreview({ file, defaultOpen = false }: { file: File | null; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  const url = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  useEffect(() => {
    setOpen(defaultOpen);
  }, [file, defaultOpen]);

  if (!file || !url) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-gray-800">Preview</p>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            {open ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {open ? "Hide preview" : "Show preview"}
          </Button>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-brand-700 underline"
          >
            <ExternalLink className="h-4 w-4" /> Open in new tab
          </a>
        </div>
      </div>
      {open && (file.type === "image/png" || file.type === "image/jpeg" || /\.(png|jpe?g)$/i.test(file.name)) ? (
        <div className="flex justify-center rounded-lg border border-gray-200 bg-gray-50 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL, not an optimisable asset */}
          <img src={url} alt="Selected image preview" className="max-h-80 max-w-full rounded object-contain" />
        </div>
      ) : open ? (
        <iframe
          src={url}
          title="PDF preview"
          className="h-80 w-full rounded-lg border border-gray-200 bg-white sm:h-96"
        />
      ) : null}
      {open && (
        <p className="text-xs text-gray-500">
          If the preview does not appear on your device, use &quot;Open in new tab&quot;.
        </p>
      )}
    </div>
  );
}
