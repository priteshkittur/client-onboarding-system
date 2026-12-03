import Link from "next/link";
import { desc, eq, gte, sql, sum } from "drizzle-orm";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Clock3,
  Sparkles,
  Users,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardChart, type DashboardChartPoint } from "@/components/dashboard-chart";
import { getDb } from "@/db";
import { activities, clients, onboardingTasks } from "@/db/schema";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const monthFormatter = new Intl.DateTimeFormat("en", { month: "short" });
const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
});

function statusVariant(status: string) {
  if (status === "active") return "success";
  if (status === "offboarded") return "default";
  if (status === "lead") return "warning";
  return "info";
}

function timeAgo(date: Date) {
  const hours = Math.max(1, Math.floor((Date.now() - date.getTime()) / 3_600_000));
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export default async function DashboardPage() {
  const db = getDb();
  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  const chartStart = new Date();
  chartStart.setDate(1);
  chartStart.setMonth(chartStart.getMonth() - 6);

  const [
    clientRows,
    statusCounts,
    recentClientCount,
    onboardingTaskTotals,
    firstOnboardingClient,
    recentActivities,
    monthlyClientRows,
  ] = await Promise.all([
    db.select().from(clients).orderBy(desc(clients.createdAt)),
    db
      .select({ status: clients.status, count: sum(sql<number>`1`) })
      .from(clients)
      .groupBy(clients.status),
    db
      .select({ count: sum(sql<number>`1`) })
      .from(clients)
      .where(gte(clients.createdAt, monthAgo)),
    db
      .select({
        total: sum(sql<number>`1`),
        completed: sum(
          sql<number>`case when ${onboardingTasks.status} = 'completed' then 1 else 0 end`,
        ),
      })
      .from(onboardingTasks)
      .innerJoin(clients, eq(onboardingTasks.clientId, clients.id))
      .where(eq(clients.status, "onboarding")),
    db
      .select()
      .from(clients)
      .where(eq(clients.status, "onboarding"))
      .orderBy(desc(clients.createdAt))
      .limit(1),
    db
      .select({
        id: activities.id,
        type: activities.type,
        note: activities.note,
        createdAt: activities.createdAt,
        company: clients.company,
      })
      .from(activities)
      .innerJoin(clients, eq(activities.clientId, clients.id))
      .orderBy(desc(activities.createdAt))
      .limit(3),
    db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${clients.createdAt}), 'YYYY-MM')`,
        count: sum(sql<number>`1`),
      })
      .from(clients)
      .where(gte(clients.createdAt, chartStart))
      .groupBy(sql`date_trunc('month', ${clients.createdAt})`)
      .orderBy(sql`date_trunc('month', ${clients.createdAt})`),
  ]);

  const counts = new Map(
    statusCounts.map((row) => [row.status, Number(row.count ?? 0)]),
  );
  const totalClients = clientRows.length;
  const onboardingCount = counts.get("onboarding") ?? 0;
  const activeCount = counts.get("active") ?? 0;
  const completedTasks = Number(onboardingTaskTotals[0]?.completed ?? 0);
  const totalOnboardingTasks = Number(onboardingTaskTotals[0]?.total ?? 0);
  const averageCompletion =
    totalOnboardingTasks === 0
      ? 0
      : Math.round((completedTasks / totalOnboardingTasks) * 100);
  const monthData = new Map(
    monthlyClientRows.map((row) => [row.month, Number(row.count ?? 0)]),
  );
  const chartData: DashboardChartPoint[] = Array.from({ length: 7 }, (_, index) => {
    const month = new Date(chartStart);
    month.setMonth(chartStart.getMonth() + index);
    return {
      month: monthFormatter.format(month),
      clients: monthData.get(
        `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`,
      ) ?? 0,
    };
  });
  const onboardingClient = firstOnboardingClient[0];
  const onboardingClientTasks = onboardingClient
    ? await db
        .select()
        .from(onboardingTasks)
        .where(eq(onboardingTasks.clientId, onboardingClient.id))
    : [];
  const clientTaskProgress =
    onboardingClientTasks.length === 0
      ? 0
      : Math.round(
          (onboardingClientTasks.filter((task) => task.status === "completed").length /
            onboardingClientTasks.length) *
            100,
        );
  const metricCards = [
    {
      label: "Total clients",
      value: String(totalClients),
      change: `+${Number(recentClientCount[0]?.count ?? 0)}`,
      note: "added in the last 30 days",
      icon: Users,
      positive: true,
    },
    {
      label: "In onboarding",
      value: String(onboardingCount),
      change: `${counts.get("lead") ?? 0}`,
      note: "leads to follow up",
      icon: Clock3,
      positive: onboardingCount > 0,
    },
    {
      label: "Active clients",
      value: String(activeCount),
      change: `${counts.get("offboarded") ?? 0}`,
      note: "offboarded",
      icon: BriefcaseBusiness,
      positive: true,
    },
    {
      label: "Onboarding completion",
      value: `${averageCompletion}%`,
      change: `${completedTasks}/${totalOnboardingTasks}`,
      note: "tasks completed",
      icon: Sparkles,
      positive: averageCompletion >= 50,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            {new Intl.DateTimeFormat("en", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            }).format(new Date())}
          </p>
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">
            Good morning, Alex <span aria-hidden="true">☀️</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Here&apos;s what&apos;s happening with your clients today.
          </p>
        </div>
        <Link href="/clients" className={cn(buttonVariants(), "w-fit")}>
          <ArrowRight size={16} />
          View clients
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        {metricCards.map(({ label, value, change, note, icon: Icon, positive }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{label}</p>
                  <p className="mt-2 text-[26px] font-semibold tracking-tight text-slate-900">
                    {value}
                  </p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf5f0] text-[#397659]">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px]">
                {positive ? (
                  <ArrowUpRight size={13} className="text-emerald-700" />
                ) : (
                  <ArrowDownRight size={13} className="text-amber-700" />
                )}
                <span
                  className={
                    positive
                      ? "font-semibold text-emerald-700"
                      : "font-semibold text-amber-700"
                  }
                >
                  {change}
                </span>
                <span className="text-slate-400">{note}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Client growth</CardTitle>
              <CardDescription className="mt-1">
                New client spaces over the last 7 months
              </CardDescription>
            </div>
            <Badge variant="outline">From your client list</Badge>
          </CardHeader>
          <CardContent>
            <div className="mb-1 flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight text-slate-900">
                {totalClients}
              </span>
              <span className="text-xs text-slate-500">total clients</span>
            </div>
            <DashboardChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Onboarding progress</CardTitle>
              <CardDescription className="mt-1">
                {onboardingClient
                  ? `${onboardingClient.company} · ${onboardingClient.plan} plan`
                  : "No clients currently onboarding"}
              </CardDescription>
            </div>
            {onboardingClient && (
              <Link href={`/clients/${onboardingClient.id}`} aria-label="Open onboarding client">
                <ArrowRight size={17} className="text-slate-400 hover:text-slate-700" />
              </Link>
            )}
          </CardHeader>
          <CardContent>
            {onboardingClient ? (
              <>
                <div className="flex items-end justify-between">
                  <div className="text-3xl font-semibold tracking-tight text-slate-900">
                    {clientTaskProgress}%
                  </div>
                  <span className="mb-1 text-[11px] text-slate-500">
                    {onboardingClientTasks.filter((task) => task.status === "completed").length} of{" "}
                    {onboardingClientTasks.length} tasks complete
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#579779]"
                    style={{ width: `${clientTaskProgress}%` }}
                  />
                </div>
                <div className="mt-5 space-y-3.5">
                  {onboardingClientTasks.slice(0, 5).map((task) => {
                    const done = task.status === "completed";
                    return (
                      <div className="flex items-center gap-2.5" key={task.id}>
                        <span
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-full ${
                            done
                              ? "bg-[#eaf4ed] text-[#397659]"
                              : "border border-slate-200 bg-white text-transparent"
                          }`}
                        >
                          <Check size={11} strokeWidth={2.5} />
                        </span>
                        <span
                          className={`text-xs ${
                            done ? "text-slate-500" : "text-slate-700"
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href={`/clients/${onboardingClient.id}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#246b52] hover:text-[#194d3b]"
                >
                  View onboarding
                  <ArrowRight size={13} />
                </Link>
              </>
            ) : (
              <Link
                href="/clients"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#246b52]"
              >
                Add your first client
                <ArrowRight size={13} />
              </Link>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent clients</CardTitle>
              <CardDescription className="mt-1">
                A quick look at your latest accounts
              </CardDescription>
            </div>
            <Link
              href="/clients"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#246b52] hover:underline"
            >
              View all
              <ArrowRight size={13} />
            </Link>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left">
              <thead>
                <tr className="border-y border-slate-100 bg-[#fbfcfb] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  <th className="px-5 py-3">Client</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientRows.slice(0, 4).map((client) => (
                  <tr className="hover:bg-slate-50/70" key={client.id}>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/clients/${client.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <Avatar name={client.name} size="sm" />
                        <span className="text-xs font-semibold text-slate-800">
                          {client.company}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{client.plan}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant={statusVariant(client.status)}>
                        {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-500">
                      {dateFormatter.format(client.createdAt)}
                    </td>
                  </tr>
                ))}
                {clientRows.length === 0 && (
                  <tr>
                    <td className="px-5 py-8 text-center text-xs text-slate-500" colSpan={4}>
                      No clients yet. Add one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription className="mt-1">
                The latest updates from your team
              </CardDescription>
            </div>
            <Badge variant="outline">Live</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              {recentActivities.map((activity, index) => (
                <div className="flex gap-3" key={activity.id}>
                  <span className="relative flex w-9 shrink-0 justify-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf5f0] text-[#397659]">
                      {index === 0 ? <Check size={15} /> : <Sparkles size={14} />}
                    </span>
                    {index < recentActivities.length - 1 && (
                      <span className="absolute top-9 h-7 border-l border-dashed border-slate-200" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-xs font-medium text-slate-800">{activity.note}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{activity.company}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-[10px] text-slate-400">
                    {timeAgo(activity.createdAt)}
                  </span>
                </div>
              ))}
              {recentActivities.length === 0 && (
                <p className="text-xs text-slate-500">No recent activity yet.</p>
              )}
            </div>
            <Link
              href="/clients"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#246b52] hover:text-[#194d3b]"
            >
              See all clients
              <ArrowRight size={13} />
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
