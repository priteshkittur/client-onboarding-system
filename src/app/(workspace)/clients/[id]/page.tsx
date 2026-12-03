import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Circle,
  Mail,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDb } from "@/db";
import { clients, onboardingTasks, teamMembers } from "@/db/schema";

type ClientDetailPageProps = {
  params: { id: string };
};

function statusVariant(status: string) {
  if (status === "active") return "success";
  if (status === "offboarded") return "default";
  if (status === "lead") return "warning";
  return "info";
}

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const db = getDb();
  const [client] = await db
    .select()
    .from(clients)
    .where(eq(clients.id, params.id))
    .limit(1);

  if (!client) notFound();

  const [tasks, [assignedMember]] = await Promise.all([
    db
      .select()
      .from(onboardingTasks)
      .where(eq(onboardingTasks.clientId, client.id)),
    client.assignedTo
      ? db
          .select()
          .from(teamMembers)
          .where(eq(teamMembers.id, client.assignedTo))
          .limit(1)
      : Promise.resolve([]),
  ]);
  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const progress =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);
  const createdLabel = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(client.createdAt);

  return (
    <div className="space-y-6">
      <Link
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-800"
        href="/clients"
      >
        <ArrowLeft size={14} />
        Back to clients
      </Link>

      <Card>
        <CardContent className="p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <Avatar name={client.name} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">
                    {client.company}
                  </h1>
                  <Badge variant={statusVariant(client.status)}>
                    {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">{client.plan} plan</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                  <a
                    className="inline-flex items-center gap-1.5 hover:text-[#246b52]"
                    href={`mailto:${client.email}`}
                  >
                    <Mail size={14} />
                    {client.email}
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Client since {createdLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Primary contact
              </p>
              <p className="mt-2 text-sm font-medium text-slate-800">{client.name}</p>
              <p className="mt-1 text-xs text-slate-500">{client.email}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Onboarding progress
              </p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#559476]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-slate-800">{progress}%</span>
              </div>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Monthly value
              </p>
              <p className="mt-2 text-sm font-medium text-slate-800">
                ${Number(client.monthlyValue).toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {assignedMember ? `Assigned to ${assignedMember.name}` : "No team member assigned"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Onboarding checklist</CardTitle>
          <CardDescription>Track the tasks for {client.company}.</CardDescription>
        </CardHeader>
        <CardContent>
          {tasks.length > 0 ? (
            <div className="space-y-1">
              {tasks.map((task) => {
                const done = task.status === "completed";
                return (
                  <div
                    className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-slate-50"
                    key={task.id}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        done
                          ? "bg-[#edf5f0] text-[#397659]"
                          : "border border-slate-200 text-slate-300"
                      }`}
                    >
                      {done ? <Check size={13} /> : <Circle size={7} fill="currentColor" />}
                    </span>
                    <span className="flex-1 text-sm text-slate-700">{task.title}</span>
                    <span className="text-[11px] text-slate-400">
                      {done ? "Complete" : task.status === "in_progress" ? "In progress" : "Upcoming"}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No onboarding tasks have been added yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
