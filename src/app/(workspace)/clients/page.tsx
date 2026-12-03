import { ClientsTable } from "@/components/clients-table";

export default function ClientsPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Relationships, all in one place</p>
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">Clients</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Keep every client relationship moving forward.
          </p>
        </div>
      </div>
      <ClientsTable />
    </div>
  );
}
