"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAdminAuth } from "@/lib/admin-auth";
import { api } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { formatDateTime } from "@/lib/format";

export default function AdminAdminsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { me } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [removeTarget, setRemoveTarget] = useState<{ id: number; email: string } | null>(null);

  const list = useQuery({ queryKey: ["admin", "admins"], queryFn: api.admins });

  const add = useMutation({
    mutationFn: () => api.createAdmin(email.trim()),
    onSuccess: (created) => {
      setEmail("");
      toast(`${created.email} added as an admin.`, "success");
      queryClient.invalidateQueries({ queryKey: ["admin", "admins"] });
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  const remove = useMutation({
    mutationFn: () => api.deleteAdmin(removeTarget?.id ?? 0),
    onSuccess: () => {
      toast("Admin removed. They can no longer sign in.", "success");
      setRemoveTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "admins"] });
    },
    onError: (e) => toast(errorMessage(e), "error"),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    add.mutate();
  }

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-xl font-bold">Admins</h1>

      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          On Supabase&apos;s free plan, the built-in email sender can only email <strong>members of your Supabase organization</strong>,
          at <strong>2 emails per hour</strong> across the whole project. Invite each new admin email to your Supabase organization
          (Organization → Members) so they can receive the sign-in link or code. 50,000 MAU is a user count, not an email limit.
        </p>
      </div>

      <Card>
        <CardTitle className="mb-4">Add an admin</CardTitle>
        <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            aria-label="New admin email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
          />
          <Button type="submit" loading={add.isPending} disabled={!email.trim()}>
            <Plus className="h-4 w-4" /> Add admin
          </Button>
        </form>
        <p className="mt-2 text-xs text-gray-500">
          The email is added to the sign-in allow-list and a confirmed Supabase Auth user is created for it. Only allow-listed
          emails can receive a sign-in link or code.
        </p>
      </Card>

      <Card className="p-0">
        <div className="p-5 pb-2">
          <CardTitle>Registered admins</CardTitle>
        </div>
        {list.isLoading ? (
          <div className="p-5">
            <TableSkeleton rows={3} />
          </div>
        ) : list.isError ? (
          <div className="p-5">
            <ErrorBanner message={errorMessage(list.error)} onRetry={() => list.refetch()} />
          </div>
        ) : !list.data || list.data.items.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No admins" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-y text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th scope="col" className="px-5 py-2.5">Email</th>
                  <th scope="col" className="px-5 py-2.5">Added</th>
                  <th scope="col" className="px-5 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.data.items.map((a) => (
                  <tr key={a.id}>
                    <td className="selectable px-5 py-2.5 font-medium">
                      {a.email}
                      {a.email === me?.email && (
                        <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-800">You</span>
                      )}
                    </td>
                    <td className="px-5 py-2.5 text-gray-500">{formatDateTime(a.created_at)}</td>
                    <td className="px-5 py-2.5 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={a.email === me?.email}
                        title={a.email === me?.email ? "You cannot remove your own account" : "Remove admin"}
                        onClick={() => setRemoveTarget({ id: a.id, email: a.email })}
                      >
                        <Trash2 className="h-4 w-4" /> Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove this admin?"
        description={`${removeTarget?.email ?? ""} will be removed from the allow-list and will no longer be able to sign in.`}
        confirmLabel="Remove admin"
        tone="danger"
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  );
}
