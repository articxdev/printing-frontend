"use client";

import { Camera, QrCode } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}
type DetectorCtor = new (options: { formats: string[] }) => BarcodeDetectorLike;

function extractKioskId(raw: string): string | null {
  try {
    const url = new URL(raw, window.location.origin);
    const m = /^\/machine\/([^/]+)/.exec(url.pathname);
    if (m) return decodeURIComponent(m[1]);
    if (/^\/k\/([^/]+)/.test(url.pathname)) return decodeURIComponent(url.pathname.split("/")[2]);
  } catch {
    // Not a URL; treat as a bare kiosk ID.
  }
  const clean = raw.trim().replace(/^.*\/machine\//, "").replace(/^.*\/k\//, "").split(/[/?#]/)[0];
  return /^[A-Za-z0-9_-]{1,40}$/.test(clean) ? clean : null;
}

export function KioskScanner({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [manual, setManual] = useState("");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const go = useCallback(
    (kioskId: string) => {
      setCameraError(null);
      onClose();
      router.push(`/machine/${encodeURIComponent(kioskId)}`);
    },
    [onClose, router],
  );

  useEffect(() => {
    if (!open || scanning) return;
    const Detector = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera QR scanning is not supported in this browser. Enter the kiosk ID below.");
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;
    let timer = 0;
    setCameraError(null);

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setScanning(true);
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        const detector = new Detector({ formats: ["qr_code"] });
        const tick = async () => {
          if (cancelled) return;
          try {
            const found = await detector.detect(video);
            const id = found.length ? extractKioskId(found[0].rawValue) : null;
            if (id) {
              stream?.getTracks().forEach((t) => t.stop());
              setScanning(false);
              go(id);
              return;
            }
          } catch {
            // Ignore transient detection errors.
          }
          timer = window.setTimeout(tick, 250);
        };
        tick();
      } catch {
        setCameraError("Camera access was denied or unavailable. Enter the kiosk ID below.");
        setScanning(false);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
      setScanning(false);
    };
  }, [open, go, scanning]);

  return (
    <Modal open={open} onClose={onClose} title="Scan a kiosk" description="Point your camera at the QR code on the kiosk." size="sm">
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-2xl bg-pine-950">
          <video ref={videoRef} muted playsInline className="aspect-[4/3] w-full object-cover" />
          {!cameraError && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-44 w-44 rounded-2xl border-2 border-brand-300/80 shadow-[0_0_0_999px_rgba(0,0,0,0.45)]" />
            </div>
          )}
          {cameraError && (
            <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 p-6 text-center text-sm text-brand-100/80">
              <Camera className="h-8 w-8 text-brand-300" aria-hidden />
              <p>{cameraError}</p>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const id = extractKioskId(manual);
            if (id) go(id);
          }}
          className="space-y-3"
        >
          <Field label="Or enter the kiosk ID" htmlFor="kiosk-id" hint="Printed on the kiosk label, e.g. kiosk-1.">
            <div className="flex gap-2">
              <Input id="kiosk-id" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="kiosk-1" />
              <Button type="submit" disabled={!extractKioskId(manual)}>
                <QrCode className="h-4 w-4" /> Go
              </Button>
            </div>
          </Field>
        </form>
      </div>
    </Modal>
  );
}
