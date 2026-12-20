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
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="rounded-full bg-brand-50 p-2 text-brand-700">
          <Lock className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Tester access code</h2>
          <p className="text-sm text-gray-600">This kiosk is in a testing setup. Enter the access code to continue.</p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Access code"
          aria-label="Access code"
          autoComplete="one-time-code"
          autoFocus
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" loading={busy} disabled={!code.trim()} fullWidth size="lg">
          Unlock
        </Button>
      </form>
    </Card>
  );
}
