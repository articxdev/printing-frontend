"use client";

import { Download } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

async function makeDataUrl(value: string, width = 320): Promise<string> {
  try {
    return await QRCode.toDataURL(value, { width, margin: 1, errorCorrectionLevel: "M" });
  } catch {
    return "";
  }
}

export function QrCode({ value, size = 160 }: { value: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let alive = true;
    makeDataUrl(value, size * 2).then((url) => alive && setSrc(url));
    return () => {
      alive = false;
    };
  }, [value, size]);

  if (!src) return <div className="flex items-center justify-center rounded-2xl border border-brand-100 bg-brand-50 text-xs text-brand-600" style={{ width: size, height: size }}>Generating QR…</div>;
  // eslint-disable-next-line @next/next/no-img-element -- data URL, not an optimisable asset
  return <img src={src} alt={`QR code linking to ${value}`} width={size} height={size} className="rounded-2xl border border-gray-200 bg-white p-3 shadow-soft" />;
}

export function DownloadQrButton({ value, filename = "kiosk-qr.png" }: { value: string; filename?: string }) {
  const [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true);
    const url = await makeDataUrl(value, 800);
    setBusy(false);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  }
  return (
    <Button type="button" variant="secondary" size="sm" onClick={download} loading={busy}>
      <Download className="h-4 w-4" /> Download QR
    </Button>
  );
}
