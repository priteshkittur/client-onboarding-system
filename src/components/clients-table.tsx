"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { clients, type ClientStatus } from "@/lib/data";

const filters = ["All clients", "Onboarding", "Active", "Needs review"] as const;
type Filter = (typeof filters)[number];

function statusVariant(status: ClientStatus) {
  if (status === "Active") return "success";
  if (status === "Needs review") return "warning";
  return "info";
}

export function ClientsTable() {
  const [filter, setFilter] = useState<Filter>("All clients");
  const [search, setSearch] = useState("");

  const visibleClients = useMemo(
    () =>
      clients.filter((client) => {
        const matchesFilter = filter === "All clients" || client.status === filter;
        const query = search.trim().toLowerCase();
        const matchesSearch =
          !query ||
          client.company.toLowerCase().includes(query) ||
          client.contact.toLowerCase().includes(query) ||
          client.email.toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
      }),
    [filter, search],
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap gap-1">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                filter === item
                  ? "bg-[#edf5f0] text-[#246b52]"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 sm:w-[220px] sm:flex-none">
            <Search size={15} />
            <input
              aria-label="Search clients"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search clients..."
              className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="bg-[#fbfcfb] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
              <th className="px-5 py-3.5">Client</th>
              <th className="px-4 py-3.5">Plan</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Onboarding</th>
              <th className="px-4 py-3.5">Joined</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleClients.map((client) => (
              <tr key={client.id} className="group hover:bg-slate-50/70">
                <td className="px-5 py-4">
                  <Link href={`/clients/${client.id}`} className="flex items-center gap-3">
                    <Avatar name={client.initials} size="sm" className={client.color} />
                    <span>
                      <span className="block text-xs font-semibold text-slate-800 group-hover:text-[#246b52]">
                        {client.company}
                      </span>
                      <span className="mt-1 block text-[11px] text-slate-500">
                        {client.contact}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-4 text-xs text-slate-600">{client.plan}</td>
                <td className="px-4 py-4">
                  <Badge variant={statusVariant(client.status)}>{client.status}</Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="h-1.5 w-[68px] overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#559476]"
                        style={{ width: `${client.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] tabular-nums text-slate-500">
                      {client.progress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-xs text-slate-500">{client.joined}</td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/clients/${client.id}`}
                    className="text-xs font-medium text-[#246b52] opacity-0 transition-opacity hover:underline group-hover:opacity-100"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
            {visibleClients.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                  No clients match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
        Showing {visibleClients.length} of {clients.length} clients
      </div>
    </Card>
  );
}
