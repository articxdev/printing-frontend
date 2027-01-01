"use client";

import { Camera, QrCode, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}
type DetectorCtor = new (options: { formats: string[] }) => BarcodeDetectorLike;

/** Accepts a kiosk QR URL (/machine/<id>) or a bare kiosk ID. */
export function extractKioskId(raw: string): string | null {
  const clean = raw.trim();
  if (!clean) return null;
  try {
    const url = new URL(clean, window.location.origin);
    const m = /^\/machine\/([^/]+)/.exec(url.pathname);
    if (m) return decodeURIComponent(m[1]);
  } catch {
    // Not a URL — try parsing as a bare kiosk ID below.
  }
  const bare = clean
    .replace(/^.*\/machine\//, "")
    .replace(/^.*\/k\//, "")
    .split(/[/?#]/)[0]
    .trim();
  return /^[A-Za-z0-9_-]{1,40}$/.test(bare) ? bare : null;
}

export function KioskScanner({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [manual, setManual] = useState("");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const go = useCallback(
    (kioskId: string) => {
      setCameraError(null);
      setManual("");
      onClose();
      router.push(`/machine/${encodeURIComponent(kioskId)}`);
    },
    [onClose, router],
  );
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    if (!open) {
      setCameraActive(false);
      setCameraError(null);
      return;
    }
    const Detector = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera QR scanning is not supported in this browser. Enter the kiosk ID below.");
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;
    let timer = 0;
    setCameraError(null);

    const stop = () => {
      cancelled = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setCameraActive(true);
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        let detector: BarcodeDetectorLike;
        try {
          detector = new Detector({ formats: ["qr_code"] });
        } catch {
          setCameraError("QR detection is unavailable in this browser. Enter the kiosk ID below.");
          stop();
          setCameraActive(false);
          return;
        }
        const tick = async () => {
          if (cancelled || !video) return;
          try {
            const found = await detector.detect(video);
            const id = found.length ? extractKioskId(found[0].rawValue) : null;
            if (id) {
              stop();
              setCameraActive(false);
              goRef.current(id);
              return;
            }
          } catch {
            // Transient frame decode errors are expected while aiming.
          }
          timer = window.setTimeout(tick, 250);
        };
        tick();
      } catch {
        setCameraError("Camera access was denied or unavailable. Enter the kiosk ID below.");
        setCameraActive(false);
      }
    })();

    return () => {
      stop();
      setCameraActive(false);
    };
    // Only start/stop when the modal opens or closes — never on state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Scan a kiosk"
      description="Point your camera at the QR code on the kiosk, or enter its ID."
      size="md"
      footer={
        <Button variant="secondary" onClick={onClose}>
          <X className="h-4 w-4" /> Close
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="relative overflow-hidden rounded-2xl bg-pine-950">
          {cameraError ? (
            <div className="flex aspect-square flex-col items-center justify-center gap-3 p-6 text-center text-sm text-brand-100/80 sm:aspect-[16/10]">
              <Camera className="h-8 w-8 text-brand-300" aria-hidden />
              <p className="max-w-xs leading-relaxed">{cameraError}</p>
            </div>
          ) : (
            <div className="relative aspect-square w-full sm:aspect-[16/10]">
              <video
                ref={videoRef}
                muted
                autoPlay
                playsInline
                className="h-full w-full object-cover"
                aria-label="Camera view for scanning a kiosk QR code"
              />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-40 w-40 rounded-2xl border-2 border-brand-300/90 shadow-[0_0_0_999px_rgba(0,0,0,0.45)] sm:h-44 sm:w-44" />
              </div>
              {!cameraActive && (
                <p className="absolute inset-x-0 bottom-3 text-center text-xs text-brand-100/80">Starting camera…</p>
              )}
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
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="kiosk-id"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="kiosk-1"
                autoComplete="off"
                className="min-w-0 flex-1"
              />
              <Button type="submit" disabled={!extractKioskId(manual)} className="sm:w-auto">
                <QrCode className="h-4 w-4" /> Go to kiosk
              </Button>
            </div>
          </Field>
        </form>
      </div>
    </Modal>
  );
}
