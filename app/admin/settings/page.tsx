"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Field, Input } from "@/components/ui/input";
import { PageSpinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatRupees, parseRupeesToPaise } from "@/lib/format";

interface FormState {
  bw: string;
  color: string;
  maxPages: string;
  queueLimit: string;
  avgMinutes: string;
  support: string;
}

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: ["admin", "settings"], queryFn: api.settings });
  const [form, setForm] = useState<FormState>({ bw: "", color: "", maxPages: "", queueLimit: "", avgMinutes: "", support: "" });

  useEffect(() => {
    if (!settings.data) return;
    setForm({
      bw: String(settings.data.price_bw_paise / 100),
      color: String(settings.data.price_color_paise / 100),
      maxPages: String(settings.data.max_pages),
      queueLimit: String(settings.data.queue_limit),
      avgMinutes: String(settings.data.avg_minutes_per_job),
      support: settings.data.support_contact,
    });
  }, [settings.data]);

  const save = useMutation({
    mutationFn: async () => {
      const bw = parseRupeesToPaise(form.bw);
      const color = parseRupeesToPaise(form.color);
      if (bw === null || color === null) throw new Error("Enter prices in rupees, e.g. 2 or 2.50.");
      const maxPages = Number(form.maxPages);
      const queueLimit = Number(form.queueLimit);
      const avgMinutes = Number(form.avgMinutes);
      if (!Number.isInteger(maxPages) || maxPages < 1 || maxPages > 500) throw new Error("Max pages must be a whole number between 1 and 500.");
      if (!Number.isInteger(queueLimit) || queueLimit < 1 || queueLimit > 100) throw new Error("Queue limit must be a whole number between 1 and 100.");
      if (!Number.isFinite(avgMinutes) || avgMinutes < 0 || avgMinutes > 120) throw new Error("Average minutes per job must be between 0 and 120.");
      return api.updateSettings({
        price_bw_paise: bw,
        price_color_paise: color,
        max_pages: maxPages,
        queue_limit: queueLimit,
        avg_minutes_per_job: avgMinutes,
        support_contact: form.support.trim(),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["admin", "settings"], data);
      queryClient.invalidateQueries({ queryKey: ["config"] });
      toast("Settings saved.", "success");
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    save.mutate();
  }

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Settings</h1>

      {settings.isError && <ErrorBanner message={errorMessage(settings.error)} onRetry={() => settings.refetch()} />}
      {settings.isLoading && <PageSpinner />}

      {settings.data && (
        <Card>
          <CardTitle className="mb-4">Printing and pricing</CardTitle>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Black & white (₹ per page)" htmlFor="bw" hint={`Currently ${formatRupees(settings.data.price_bw_paise)}`}>
                <Input id="bw" inputMode="decimal" value={form.bw} onChange={(e) => setForm({ ...form, bw: e.target.value })} />
              </Field>
              <Field label="Colour (₹ per page)" htmlFor="color" hint={`Currently ${formatRupees(settings.data.price_color_paise)}`}>
                <Input id="color" inputMode="decimal" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              </Field>
              <Field label="Max pages per file" htmlFor="maxPages" hint="1–500">
                <Input id="maxPages" type="number" min={1} max={500} value={form.maxPages} onChange={(e) => setForm({ ...form, maxPages: e.target.value })} />
              </Field>
              <Field label="Queue limit" htmlFor="queueLimit" hint="Max waiting jobs before a kiosk stops accepting orders (1–100).">
                <Input id="queueLimit" type="number" min={1} max={100} value={form.queueLimit} onChange={(e) => setForm({ ...form, queueLimit: e.target.value })} />
              </Field>
              <Field label="Average minutes per job" htmlFor="avgMinutes" hint="Used for the customer wait estimate.">
                <Input id="avgMinutes" type="number" step="0.5" min={0} max={120} value={form.avgMinutes} onChange={(e) => setForm({ ...form, avgMinutes: e.target.value })} />
              </Field>
              <Field label="Support contact" htmlFor="support" hint="Shown to customers when something goes wrong.">
                <Input id="support" value={form.support} placeholder="e.g. +91 90000 00000 or support@example.com" onChange={(e) => setForm({ ...form, support: e.target.value })} />
              </Field>
            </div>
            <Button type="submit" loading={save.isPending}>
              Save settings
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
