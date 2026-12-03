import Link from "next/link";
import { and, count, desc, eq, gte, sql, sum } from "drizzle-orm";
import {
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  Users,
  UserX,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ClientsByStatusChart,
  RevenueByMonthChart,
  type RevenuePoint,
  type StatusPoint,
} from "@/components/dashboard-analytics-charts";
import { getDb } from "@/db";
import {
  clients,
  onboardingTasks,
  performanceMetrics,
} from "@/db/schema";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statuses = ["lead", "onboarding", "active", "offboarded"] as const;
const monthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
const monthLabel = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "2-digit",
});
const shortDate = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
});
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function statusVariant(status: string) {
  if (status === "active") return "success";
  if (status === "offboarded") return "default";
  if (status === "lead") return "warning";
  return "info";
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default async function DashboardPage() {
  const db = getDb();
  const chartStart = new Date();
  chartStart.setDate(1);
  chartStart.setMonth(chartStart.getMonth() - 5);

  const [
    clientCounts,
    mrrRows,
    revenueRows,
    performanceRows,
    onboardingRows,
    completedOnboardingTasks,
    recentClients,
  ] = await Promise.all([
    db
      .select({ status: clients.status, total: count() })
      .from(clients)
      .groupBy(clients.status),
    db
      .select({ total: sum(clients.monthlyValue) })
      .from(clients)
      .where(eq(clients.status, "active")),
    db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${performanceMetrics.month}), 'YYYY-MM')`,
        revenue: sum(performanceMetrics.revenue),
      })
      .from(performanceMetrics)
      .where(gte(performanceMetrics.month, chartStart.toISOString().slice(0, 10)))
      .groupBy(sql`date_trunc('month', ${performanceMetrics.month})`)
      .orderBy(sql`date_trunc('month', ${performanceMetrics.month})`),
    db
      .select({
        clientId: clients.id,
        name: clients.name,
        company: clients.company,
        averageSatisfaction: sql<number>`avg(${performanceMetrics.satisfactionScore})`,
        revenue: sum(performanceMetrics.revenue),
      })
      .from(performanceMetrics)
      .innerJoin(clients, eq(performanceMetrics.clientId, clients.id))
      .groupBy(clients.id, clients.name, clients.company),
    db
      .select({
        clientId: clients.id,
        createdAt: clients.createdAt,
        completedAt: onboardingTasks.completedAt,
      })
      .from(clients)
      .innerJoin(onboardingTasks, eq(onboardingTasks.clientId, clients.id))
      .where(
        and(
          eq(clients.status, "active"),
          eq(onboardingTasks.taskType, "onboarding"),
        ),
      ),
    db
      .select({
        total: count(),
        completed: sum(
          sql<number>`case when ${onboardingTasks.status} = 'completed' then 1 else 0 end`,
        ),
      })
      .from(onboardingTasks)
      .innerJoin(clients, eq(onboardingTasks.clientId, clients.id))
      .where(
        and(
          eq(clients.status, "onboarding"),
          eq(onboardingTasks.taskType, "onboarding"),
        ),
      ),
    db.select().from(clients).orderBy(desc(clients.createdAt)).limit(5),
  ]);

  const counts = new Map(
    clientCounts.map((row) => [row.status, row.total]),
  );
  const totalClients = clientCounts.reduce((total, row) => total + row.total, 0);
  const activeClients = counts.get("active") ?? 0;
  const onboardingClients = counts.get("onboarding") ?? 0;
  const offboardedClients = counts.get("offboarded") ?? 0;
  const churnRate =
    totalClients === 0 ? 0 : (offboardedClients / totalClients) * 100;
  const mrr = Number(mrrRows[0]?.total ?? 0);

  const revenues = new Map(
    revenueRows.map((row) => [row.month, Number(row.revenue ?? 0)]),
  );
  const revenueChart: RevenuePoint[] = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(chartStart);
    month.setMonth(chartStart.getMonth() + index);
    return {
      month: monthLabel.format(month),
      revenue: revenues.get(monthKey(month)) ?? 0,
    };
  });

  const statusChart: StatusPoint[] = statuses.map((status) => ({
    status,
    count: counts.get(status) ?? 0,
  }));
  const rankedClients = performanceRows
    .map((row) => ({
      ...row,
      averageSatisfaction: Number(row.averageSatisfaction),
      revenue: Number(row.revenue ?? 0),
    }))
    .sort((a, b) => b.averageSatisfaction - a.averageSatisfaction);
  const topClients = rankedClients.slice(0, 5);
  const bottomClients = [...rankedClients]
    .sort((a, b) => a.averageSatisfaction - b.averageSatisfaction)
    .slice(0, 5);

  const onboardingByClient = new Map<
    string,
    { createdAt: Date; completedAt: Date[]; taskCount: number }
  >();
  for (const row of onboardingRows) {
    const current = onboardingByClient.get(row.clientId) ?? {
      createdAt: row.createdAt,
      completedAt: [],
      taskCount: 0,
    };
    current.taskCount += 1;
    if (row.completedAt) current.completedAt.push(row.completedAt);
    onboardingByClient.set(row.clientId, current);
  }
  const completedOnboardingDurations = Array.from(onboardingByClient.values())
    .filter((entry) => entry.taskCount > 0 && entry.completedAt.length === entry.taskCount)
    .map((entry) => {
      const lastCompleted = Math.max(...entry.completedAt.map((date) => date.getTime()));
      return Math.max(0, (lastCompleted - entry.createdAt.getTime()) / 86_400_000);
    });
  const averageOnboardingDays =
    completedOnboardingDurations.length === 0
      ? null
      : completedOnboardingDurations.reduce((total, days) => total + days, 0) /
        completedOnboardingDurations.length;
  const completedTasks = Number(completedOnboardingTasks[0]?.completed ?? 0);
  const totalOnboardingTasks = completedOnboardingTasks[0]?.total ?? 0;

  const kpis = [
    {
      label: "Total clients",
      value: String(totalClients),
      note: `${counts.get("lead") ?? 0} leads`,
      icon: Users,
      tone: "text-[#397659] bg-[#edf5f0]",
    },
    {
      label: "Active clients",
      value: String(activeClients),
      note: "currently active",
      icon: BriefcaseBusiness,
      tone: "text-[#397659] bg-[#edf5f0]",
    },
    {
      label: "Onboarding",
      value: String(onboardingClients),
      note: "in progress",
      icon: Clock3,
      tone: "text-blue-700 bg-blue-50",
    },
    {
      label: "Churn rate",
      value: `${churnRate.toFixed(1)}%`,
      note: "all-time offboarded share",
      icon: UserX,
      tone: "text-amber-700 bg-amber-50",
    },
    {
      label: "Monthly recurring revenue",
      value: currency.format(mrr),
      note: "active clients",
      icon: Wallet,
      tone: "text-[#397659] bg-[#edf5f0]",
    },
  ];

  function PerformanceTable({
    title,
    description,
    rows,
    emptyMessage,
  }: {
    title: string;
    description: string;
    rows: typeof topClients;
    emptyMessage: string;
  }) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[400px] text-left">
              <thead>
                <tr className="border-y border-slate-100 bg-[#fbfcfb] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  <th className="px-5 py-3">Client</th>
                  <th className="px-4 py-3 text-right">Satisfaction</th>
                  <th className="px-5 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr className="hover:bg-slate-50/70" key={row.clientId}>
                    <td className="px-5 py-3">
                      <Link
                        className="flex items-center gap-2.5"
                        href={`/clients/${row.clientId}`}
                      >
                        <Avatar name={row.name} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-slate-800">
                            {row.company}
                          </span>
                          <span className="block text-[11px] text-slate-500">{row.name}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-medium tabular-nums text-slate-700">
                      {row.averageSatisfaction.toFixed(1)} / 5
                    </td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums text-slate-600">
                      {currency.format(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 pb-5 text-sm text-slate-500">{emptyMessage}</p>
        )}
      </Card>
    );
  }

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
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Client health and performance, calculated from your workspace data.
          </p>
        </div>
        <Link href="/clients" className={cn(buttonVariants(), "w-fit")}>
          <ArrowRight size={16} />
          View clients
        </Link>
      </div>

      {totalClients === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-sm font-semibold text-slate-900">Your dashboard is ready</p>
              <p className="mt-1 text-xs text-slate-500">
                Add a client to start seeing live onboarding and performance insights.
              </p>
            </div>
            <Link href="/clients" className={cn(buttonVariants(), "w-fit shrink-0")}>
              Add your first client
              <ArrowRight size={16} />
            </Link>
          </CardContent>
        </Card>
      )}

      <section
        aria-label="Key performance indicators"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {kpis.map(({ label, value, note, icon: Icon, tone }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{label}</p>
                  <p className="mt-2 truncate text-[25px] font-semibold tracking-tight text-slate-900">
                    {value}
                  </p>
                </div>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                  <Icon size={17} strokeWidth={1.8} />
                </span>
              </div>
              <p className="mt-3 text-[11px] text-slate-400">{note}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Revenue by month</CardTitle>
            <CardDescription>
              Revenue recorded in performance metrics for the last six months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueByMonthChart data={revenueChart} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Clients by status</CardTitle>
            <CardDescription>Current client distribution by lifecycle status.</CardDescription>
          </CardHeader>
          <CardContent>
            <ClientsByStatusChart data={statusChart} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-sm font-semibold text-slate-900">Average onboarding time</p>
            <p className="mt-1 text-xs text-slate-500">
              From client creation to completion of every onboarding task.
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-2xl font-semibold tracking-tight text-slate-900">
              {averageOnboardingDays === null
                ? "—"
                : `${averageOnboardingDays.toFixed(1)} days`}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {averageOnboardingDays === null
                ? "No completed onboarding durations recorded yet."
                : `Based on ${completedOnboardingDurations.length} completed client${completedOnboardingDurations.length === 1 ? "" : "s"}.`}
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-5 xl:grid-cols-2">
        <PerformanceTable
          description="Highest average satisfaction score among clients with recorded metrics."
          emptyMessage="Performance metrics have not been recorded yet."
          rows={topClients}
          title="Top performing clients"
        />
        <PerformanceTable
          description="Lowest average satisfaction score among clients with recorded metrics."
          emptyMessage="Performance metrics have not been recorded yet."
          rows={bottomClients}
          title="Bottom performing clients"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recently added clients</CardTitle>
              <CardDescription className="mt-1">
                Latest client accounts in this workspace.
              </CardDescription>
            </div>
            <Link
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#246b52] hover:underline"
              href="/clients"
            >
              View all
              <ArrowRight size={13} />
            </Link>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-left">
              <thead>
                <tr className="border-y border-slate-100 bg-[#fbfcfb] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  <th className="px-5 py-3">Client</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentClients.map((client) => (
                  <tr className="hover:bg-slate-50/70" key={client.id}>
                    <td className="px-5 py-3">
                      <Link
                        className="flex items-center gap-2.5"
                        href={`/clients/${client.id}`}
                      >
                        <Avatar name={client.name} size="sm" />
                        <span>
                          <span className="block text-xs font-semibold text-slate-800">
                            {client.company}
                          </span>
                          <span className="block text-[11px] text-slate-500">
                            {client.name}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(client.status)}>
                        {formatStatus(client.status)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-slate-500">
                      {shortDate.format(client.createdAt)}
                    </td>
                  </tr>
                ))}
                {recentClients.length === 0 && (
                  <tr>
                    <td className="px-5 py-10 text-center text-sm text-slate-500" colSpan={3}>
                      No clients to show yet. Add a client to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Onboarding tasks</CardTitle>
            <CardDescription>
              Completion progress across current onboarding clients.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <p className="text-3xl font-semibold tracking-tight text-slate-900">
                {totalOnboardingTasks === 0
                  ? "—"
                  : `${Math.round((completedTasks / totalOnboardingTasks) * 100)}%`}
              </p>
              <p className="mb-1 text-xs text-slate-500">
                {completedTasks} of {totalOnboardingTasks} completed
              </p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#579779]"
                style={{
                  width: `${
                    totalOnboardingTasks === 0
                      ? 0
                      : (completedTasks / totalOnboardingTasks) * 100
                  }%`,
                }}
              />
            </div>
            <p className="mt-3 text-[11px] text-slate-400">
              {totalOnboardingTasks === 0
                ? "No onboarding tasks recorded."
                : "Only onboarding tasks are included; offboarding tasks are excluded."}
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
