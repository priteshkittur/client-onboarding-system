"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Plus, Search, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppFeedback } from "@/components/app-feedback";
import { trpc } from "@/utils/trpc";

const filters = [
  { label: "All clients", value: undefined },
  { label: "Lead", value: "lead" },
  { label: "Onboarding", value: "onboarding" },
  { label: "Active", value: "active" },
  { label: "Offboarded", value: "offboarded" },
] as const;

function statusVariant(status: string) {
  if (status === "active") return "success";
  if (status === "offboarded") return "default";
  if (status === "lead") return "warning";
  return "info";
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function AddClientDialog({ onClose }: { onClose: () => void }) {
  const utils = trpc.useUtils();
  const { toast } = useAppFeedback();
  const createClient = trpc.clients.create.useMutation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    createClient.reset();

    try {
      await createClient.mutateAsync({
        name: String(formData.get("name")),
        company: String(formData.get("company")),
        email: String(formData.get("email")),
        plan: String(formData.get("plan")),
        monthlyValue: Number(formData.get("monthlyValue")),
      });
      await utils.clients.list.invalidate();
      form.reset();
      onClose();
      toast.success("Client created and onboarding checklist added.");
    } catch {
      toast.error("Unable to create the client. Check the details and try again.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !createClient.isLoading) onClose();
      }}
    >
      <section
        aria-labelledby="add-client-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-client-title" className="text-lg font-semibold text-slate-900">
              Add a client
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add their details to start onboarding.
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            disabled={createClient.isLoading}
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-medium text-slate-700">
              Contact name
              <input
                autoComplete="name"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                maxLength={200}
                name="name"
                placeholder="Jordan Lee"
                required
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-slate-700">
              Company
              <input
                autoComplete="organization"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                maxLength={200}
                name="company"
                placeholder="Northstar Analytics"
                required
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-slate-700">
            Email address
            <input
              autoComplete="email"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
              name="email"
              placeholder="jordan@company.com"
              required
              type="email"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-medium text-slate-700">
              Plan
              <select
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                defaultValue="Growth"
                name="plan"
                required
              >
                <option>Launch</option>
                <option>Growth</option>
                <option>Scale</option>
                <option>Enterprise</option>
              </select>
            </label>
            <label className="space-y-1.5 text-xs font-medium text-slate-700">
              Monthly value
              <span className="relative block">
                <span className="absolute left-3 top-2.5 text-sm text-slate-400">$</span>
                <input
                  className="h-10 w-full rounded-lg border border-slate-200 pl-7 pr-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                  min="0"
                  name="monthlyValue"
                  placeholder="2,500"
                  required
                  step="0.01"
                  type="number"
                />
              </span>
            </label>
          </div>

          {createClient.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-700" role="alert">
              {createClient.error.data?.code === "BAD_REQUEST"
                ? createClient.error.message
                : "Unable to create the client. Check the database connection and schema, and make sure this email is not already registered."}
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              disabled={createClient.isLoading}
              onClick={onClose}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button disabled={createClient.isLoading} type="submit">
              {createClient.isLoading ? "Creating..." : "Create client"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function ClientsTable() {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]["value"]>();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const clientsQuery = trpc.clients.list.useQuery({
    search: search.trim() || undefined,
    status: activeFilter,
  });
  const clients = clientsQuery.data ?? [];

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap gap-1">
            {filters.map((filter) => (
              <button
                aria-pressed={activeFilter === filter.value}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  activeFilter === filter.value
                    ? "bg-[#edf5f0] text-[#246b52]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
                key={filter.label}
                onClick={() => setActiveFilter(filter.value)}
                type="button"
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-[220px] sm:flex-none">
              <Search size={15} />
              <input
                aria-label="Search clients"
                className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search clients..."
                value={search}
              />
            </label>
            <Button className="h-9" onClick={() => setDialogOpen(true)}>
              <Plus size={15} />
              Add Client
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-[#fbfcfb] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                <th className="px-5 py-3.5">Client</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Monthly value</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Created</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clientsQuery.isLoading &&
                Array.from({ length: 4 }, (_, index) => (
                  <tr key={`loading-${index}`}>
                    <td className="px-5 py-5" colSpan={6}>
                      <div className="space-y-3" role="status" aria-label="Loading clients">
                        <div className="h-4 animate-pulse rounded bg-slate-100" />
                        <span className="sr-only">Loading clients…</span>
                      </div>
                    </td>
                  </tr>
                ))}
              {clientsQuery.error && (
                <tr>
                  <td className="px-5 py-10 text-center text-sm text-red-700" colSpan={6}>
                    Unable to load clients. Confirm DATABASE_URL and run{" "}
                    <code className="rounded bg-red-50 px-1 py-0.5">npm run db:push</code>{" "}
                    if the database schema has not been initialized.
                    <button
                      className="ml-2 font-semibold underline"
                      onClick={() => void clientsQuery.refetch()}
                      type="button"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              )}
              {!clientsQuery.isLoading &&
                !clientsQuery.error &&
                clients.map((client) => (
                  <tr className="group hover:bg-slate-50/70" key={client.id}>
                    <td className="px-5 py-4">
                      <Link
                        className="flex items-center gap-3"
                        href={`/clients/${client.id}`}
                      >
                        <Avatar name={client.name} size="sm" />
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-slate-800 group-hover:text-[#246b52]">
                            {client.company}
                          </span>
                          <span className="mt-1 block truncate text-[11px] text-slate-500">
                            {client.name} · {client.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">{client.plan}</td>
                    <td className="px-4 py-4 text-xs tabular-nums text-slate-600">
                      ${Number(client.monthlyValue).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={statusVariant(client.status)}>
                        {formatStatus(client.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatDate(client.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        className="text-xs font-medium text-[#246b52] opacity-0 transition-opacity hover:underline group-hover:opacity-100"
                        href={`/clients/${client.id}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              {!clientsQuery.isLoading &&
                !clientsQuery.error &&
                clients.length === 0 && (
                  <tr>
                    <td className="px-5 py-12 text-center" colSpan={6}>
                      {search.trim() || activeFilter ? (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-slate-700">
                            No clients match these filters.
                          </p>
                          <p className="text-xs text-slate-500">
                            Try a different search or clear the selected status.
                          </p>
                          <button
                            className="text-xs font-semibold text-[#246b52] hover:underline"
                            onClick={() => {
                              setSearch("");
                              setActiveFilter(undefined);
                            }}
                            type="button"
                          >
                            Clear filters
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-sm font-semibold text-slate-800">
                            No clients yet
                          </p>
                          <p className="text-xs text-slate-500">
                            Add your first client to start an onboarding checklist.
                          </p>
                          <Button onClick={() => setDialogOpen(true)} size="sm">
                            <Plus size={14} />
                            Add your first client
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
          Showing {clients.length} client{clients.length === 1 ? "" : "s"}
        </div>
      </Card>

      {dialogOpen && <AddClientDialog onClose={() => setDialogOpen(false)} />}
    </>
  );
}
