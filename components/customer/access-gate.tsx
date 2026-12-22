"use client";

import { Lock } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";

/** Optional tester access gate (only shown when the backend asks for it). */
export function AccessGate({ onUnlocked }: { onUnlocked: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.submitAccessCode(code.trim());
      onUnlocked();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="animate-fade-up space-y-6">
      <div className="flex items-start gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-ink">
          <Lock className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Tester access code</h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-600">This kiosk is in a testing setup. Enter the access code to continue.</p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Access code"
          aria-label="Access code"
          autoComplete="one-time-code"
          autoFocus
        />
        {error && <p className="rounded-xl bg-clay-50 p-3 text-sm text-clay-800">{error}</p>}
        <Button type="submit" loading={busy} disabled={!code.trim()} fullWidth size="lg">
          Unlock
        </Button>
      </form>
    </Card>
  );
}
