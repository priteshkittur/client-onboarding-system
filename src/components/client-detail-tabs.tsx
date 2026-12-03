"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity as ActivityIcon,
  CalendarDays,
  Check,
  Circle,
  ClipboardCheck,
  LoaderCircle,
  Play,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppFeedback } from "@/components/app-feedback";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

type ClientTab = "overview" | "onboarding" | "activity" | "performance";

type Task = {
  id: string;
  taskType: string;
  title: string;
  status: string;
  dueDate: string | null;
};

type Activity = {
  id: string;
  type: string;
  note: string;
  createdAt: Date;
};

type Metric = {
  month: string;
  satisfactionScore: number;
  deliveredOnTime: boolean;
  revenue: string;
};

type Client = {
  id: string;
  name: string;
  company: string;
  email: string;
  status: string;
  plan: string;
  monthlyValue: string;
  createdAt: Date;
};

const tabs: { id: ClientTab; label: string; icon: typeof ClipboardCheck }[] = [
  { id: "overview", label: "Overview", icon: ClipboardCheck },
  { id: "onboarding", label: "Onboarding", icon: Check },
  { id: "activity", label: "Activity", icon: ActivityIcon },
  { id: "performance", label: "Performance", icon: TrendingUp },
];

const offboardingTitles = [
  "Complete final project handoff",
  "Transfer account files and access",
  "Schedule a closing review",
  "Revoke workspace access",
];

function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function statusVariant(status: string) {
  if (status === "active") return "success";
  if (status === "offboarded") return "default";
  if (status === "lead") return "warning";
  return "info";
}

function Checklist({
  tasks,
  clientId,
  heading,
}: {
  tasks: Task[];
  clientId: string;
  heading: string;
}) {
  const router = useRouter();
  const { toast } = useAppFeedback();
  const toggleTask = trpc.tasks.toggle.useMutation();
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);

  async function toggle(id: string) {
    setPendingTaskId(id);
    toggleTask.reset();
    try {
      await toggleTask.mutateAsync({ taskId: id });
      router.refresh();
      toast.success("Checklist task updated.");
    } catch {
      toast.error("Could not update that task. Please try again.");
    } finally {
      setPendingTaskId(null);
    }
  }

  const completed = tasks.filter((task) => task.status === "completed").length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <CardTitle>{heading}</CardTitle>
            <CardDescription className="mt-1">
              {completed} of {tasks.length} tasks complete
            </CardDescription>
          </div>
          <Badge variant={progress === 100 && tasks.length ? "success" : "outline"}>
            {progress}% complete
          </Badge>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#579779] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardHeader>
      <CardContent>
        {toggleTask.error && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
            Could not update that task. Please try again.
          </p>
        )}
        {tasks.length ? (
          <div className="space-y-1">
            {tasks.map((task) => {
              const isComplete = task.status === "completed";
              const isPending = pendingTaskId === task.id;

              return (
                <button
                  aria-pressed={isComplete}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-slate-50 disabled:opacity-60"
                  disabled={Boolean(pendingTaskId)}
                  key={task.id}
                  onClick={() => void toggle(task.id)}
                  type="button"
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      isComplete
                        ? "bg-[#edf5f0] text-[#397659]"
                        : "border border-slate-200 text-slate-300",
                    )}
                  >
                    {isPending ? (
                      <LoaderCircle className="animate-spin" size={14} />
                    ) : isComplete ? (
                      <Check size={14} />
                    ) : (
                      <Circle size={7} fill="currentColor" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-sm",
                      isComplete ? "text-slate-400 line-through" : "text-slate-700",
                    )}
                  >
                    {task.title}
                  </span>
                  {task.dueDate && (
                    <span className="hidden items-center gap-1 text-[11px] text-slate-400 sm:inline-flex">
                      <CalendarDays size={13} />
                      {formatDate(task.dueDate)}
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">
                    {isComplete ? "Done" : "Mark complete"}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">There are no tasks in this checklist yet.</p>
        )}
        <p className="sr-only">Checklist for client {clientId}</p>
      </CardContent>
    </Card>
  );
}

export function ClientDetailTabs({
  client,
  tasks,
  activities,
  metrics,
  assignedMember,
}: {
  client: Client;
  tasks: Task[];
  activities: Activity[];
  metrics: Metric[];
  assignedMember: { name: string; email: string; role: string } | null;
}) {
  const router = useRouter();
  const { toast } = useAppFeedback();
  const [activeTab, setActiveTab] = useState<ClientTab>("overview");
  const startOffboarding = trpc.tasks.startOffboarding.useMutation();
  const [offboardingError, setOffboardingError] = useState<string | null>(null);
  const onboardingTasks = tasks.filter((task) => task.taskType === "onboarding");
  const offboardingTasks = tasks.filter((task) => task.taskType === "offboarding");
  const onboardingProgress = onboardingTasks.length
    ? Math.round(
        (onboardingTasks.filter((task) => task.status === "completed").length /
          onboardingTasks.length) *
          100,
      )
    : 0;
  const chartData = metrics.map((metric) => ({
    month: new Intl.DateTimeFormat("en", {
      month: "short",
      year: "2-digit",
    }).format(new Date(`${metric.month}T00:00:00`)),
    satisfaction: metric.satisfactionScore,
    revenue: Number(metric.revenue),
  }));
  const canStartOffboarding =
    client.status !== "offboarded" && offboardingTasks.length === 0;
  const offboardingComplete =
    offboardingTasks.length === offboardingTitles.length &&
    offboardingTasks.every((task) => task.status === "completed");

  async function handleStartOffboarding() {
    setOffboardingError(null);
    try {
      await startOffboarding.mutateAsync({ clientId: client.id });
      setActiveTab("onboarding");
      router.refresh();
      toast.success("Offboarding checklist started.");
    } catch {
      setOffboardingError("Could not start offboarding. Please try again.");
      toast.error("Could not start offboarding. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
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
                    <span>{client.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{client.email}</span>
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Client since {formatDate(client.createdAt)}
                  </span>
                </div>
              </div>
            </div>
            {canStartOffboarding && (
              <Button
                disabled={startOffboarding.isLoading}
                onClick={() => void handleStartOffboarding()}
                variant="outline"
              >
                {startOffboarding.isLoading ? (
                  <LoaderCircle className="animate-spin" size={15} />
                ) : (
                  <Play size={15} />
                )}
                Start Offboarding
              </Button>
            )}
            {offboardingComplete && (
              <Badge className="h-fit" variant="success">
                Offboarding complete
              </Badge>
            )}
          </div>
          {offboardingError && (
            <p className="mt-4 text-xs text-red-700" role="alert">
              {offboardingError}
            </p>
          )}
        </CardContent>
      </Card>

      <div aria-label="Client details" className="border-b border-slate-200" role="tablist">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              aria-selected={activeTab === id}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
                activeTab === id
                  ? "border-[#246b52] text-[#246b52]"
                  : "border-transparent text-slate-500 hover:text-slate-800",
              )}
              id={`client-tab-${id}`}
              key={id}
              onClick={() => setActiveTab(id)}
              role="tab"
              type="button"
            >
              <Icon size={15} />
              {label}
              {id === "onboarding" && offboardingTasks.length > 0 && (
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px]">
                  {offboardingTasks.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div
        aria-labelledby={`client-tab-${activeTab}`}
        className="min-h-[280px]"
        id={`client-panel-${activeTab}`}
        role="tabpanel"
      >
        {activeTab === "overview" && (
          <div className="grid gap-5 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Client overview</CardTitle>
                <CardDescription>Account details and ownership</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Contact
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-slate-800">{client.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{client.email}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Account owner
                  </p>
                  {assignedMember ? (
                    <div className="mt-2 flex items-center gap-2.5">
                      <Avatar name={assignedMember.name} size="sm" />
                      <span>
                        <span className="block text-xs font-medium text-slate-800">
                          {assignedMember.name}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {assignedMember.role}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-sm text-slate-500">Not assigned</p>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Account value</CardTitle>
                <CardDescription>Current recurring client value</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold tracking-tight text-slate-900">
                  ${Number(client.monthlyValue).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
                <p className="mt-1 text-xs text-slate-500">per month · {client.plan} plan</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Onboarding progress</CardTitle>
                <CardDescription>
                  {onboardingTasks.filter((task) => task.status === "completed").length} of{" "}
                  {onboardingTasks.length} tasks complete
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#579779]"
                      style={{ width: `${onboardingProgress}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-800">
                    {onboardingProgress}%
                  </span>
                </div>
                <button
                  className="mt-4 text-xs font-semibold text-[#246b52] hover:underline"
                  onClick={() => setActiveTab("onboarding")}
                  type="button"
                >
                  View checklist
                </button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "onboarding" && (
          <div className="space-y-5">
            <Checklist
              clientId={client.id}
              heading="Onboarding checklist"
              tasks={onboardingTasks}
            />
            {offboardingTasks.length > 0 && (
              <Checklist
                clientId={client.id}
                heading="Offboarding checklist"
                tasks={offboardingTasks}
              />
            )}
            {!canStartOffboarding &&
              offboardingTasks.length === 0 &&
              client.status !== "offboarded" && (
                <p className="text-xs text-slate-500">
                  Offboarding is already in progress.
                </p>
              )}
          </div>
        )}

        {activeTab === "activity" && (
          <Card>
            <CardHeader>
              <CardTitle>Activity timeline</CardTitle>
              <CardDescription>Recent updates for {client.company}.</CardDescription>
            </CardHeader>
            <CardContent>
              {activities.length ? (
                <ol className="space-y-0">
                  {activities.map((activity, index) => (
                    <li className="flex gap-4" key={activity.id}>
                      <span className="relative flex w-9 shrink-0 justify-center">
                        <span className="z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#edf5f0] text-[#397659]">
                          {activity.type.includes("task") ? (
                            <Check size={14} />
                          ) : (
                            <ActivityIcon size={14} />
                          )}
                        </span>
                        {index < activities.length - 1 && (
                          <span className="absolute top-8 bottom-0 border-l border-slate-200" />
                        )}
                      </span>
                      <div className="flex-1 pb-6">
                        <p className="text-sm font-medium text-slate-800">{activity.note}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {activity.type.replaceAll("_", " ")} · {formatDate(activity.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-slate-500">No activity recorded yet.</p>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === "performance" && (
          <Card>
            <CardHeader>
              <CardTitle>Performance</CardTitle>
              <CardDescription>
                Monthly satisfaction and revenue for {client.company}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {chartData.length ? (
                <>
                  <div className="h-[340px] w-full">
                    <ResponsiveContainer height="100%" width="100%">
                      <LineChart
                        data={chartData}
                        margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
                      >
                        <CartesianGrid
                          stroke="#edf0ee"
                          strokeDasharray="3 4"
                          vertical={false}
                        />
                        <XAxis
                          axisLine={false}
                          dataKey="month"
                          tick={{ fill: "#98a29d", fontSize: 11 }}
                          tickLine={false}
                        />
                        <YAxis
                          axisLine={false}
                          domain={[0, 5]}
                          tick={{ fill: "#98a29d", fontSize: 11 }}
                          tickLine={false}
                          yAxisId="satisfaction"
                        />
                        <YAxis
                          axisLine={false}
                          orientation="right"
                          tick={{ fill: "#98a29d", fontSize: 11 }}
                          tickFormatter={(value: number) =>
                            `$${Number(value).toLocaleString()}`
                          }
                          tickLine={false}
                          yAxisId="revenue"
                        />
                        <Tooltip
                          contentStyle={{
                            border: "1px solid #e7ebe8",
                            borderRadius: 10,
                            boxShadow: "0 6px 20px rgba(29,45,37,.08)",
                            fontSize: 12,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Line
                          activeDot={{ r: 5 }}
                          dataKey="satisfaction"
                          dot={{ r: 3 }}
                          name="Satisfaction (out of 5)"
                          stroke="#438568"
                          strokeWidth={2.5}
                          type="monotone"
                          yAxisId="satisfaction"
                        />
                        <Line
                          activeDot={{ r: 5 }}
                          dataKey="revenue"
                          dot={{ r: 3 }}
                          name="Revenue"
                          stroke="#7386c2"
                          strokeWidth={2.5}
                          type="monotone"
                          yAxisId="revenue"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {metrics.map((metric) => (
                      <Badge key={metric.month} variant={metric.deliveredOnTime ? "success" : "warning"}>
                        {formatDate(`${metric.month}T00:00:00`)}{" "}
                        {metric.deliveredOnTime ? "on time" : "delayed"}
                      </Badge>
                    ))}
                  </div>
                </>
              ) : (
                <p className="py-12 text-center text-sm text-slate-500">
                  No performance data is available for this client yet.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
