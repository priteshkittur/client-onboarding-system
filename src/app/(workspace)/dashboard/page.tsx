import Link from "next/link";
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
import { DashboardChart } from "@/components/dashboard-chart";
import { clients, onboardingActivity, onboardingSteps } from "@/lib/data";
import { cn } from "@/lib/utils";

const metrics = [
  {
    label: "Total clients",
    value: "24",
    change: "+12.5%",
    note: "vs. last month",
    icon: Users,
    positive: true,
  },
  {
    label: "In onboarding",
    value: "8",
    change: "+2",
    note: "new this month",
    icon: Clock3,
    positive: true,
  },
  {
    label: "Active projects",
    value: "16",
    change: "+8.2%",
    note: "vs. last month",
    icon: BriefcaseBusiness,
    positive: true,
  },
  {
    label: "Avg. completion",
    value: "76%",
    change: "-3.1%",
    note: "vs. last month",
    icon: Sparkles,
    positive: false,
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Monday, November 4, 2024</p>
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">
            Good morning, Alex <span aria-hidden="true">☀️</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Here&apos;s what&apos;s happening with your clients today.
          </p>
        </div>
        <Link
          href="/clients"
          className={cn(buttonVariants(), "w-fit")}
        >
          <ArrowRight size={16} />
          View clients
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        {metrics.map(({ label, value, change, note, icon: Icon, positive }) => (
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
                <span className={positive ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>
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
              <CardDescription className="mt-1">New client spaces over the last 7 months</CardDescription>
            </div>
            <Badge variant="success">+18.6% this quarter</Badge>
          </CardHeader>
          <CardContent>
            <div className="mb-1 flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight text-slate-900">38</span>
              <span className="text-xs text-slate-500">total clients</span>
            </div>
            <DashboardChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Onboarding progress</CardTitle>
              <CardDescription className="mt-1">Northstar Labs · Scale plan</CardDescription>
            </div>
            <Link href="/clients/northstar-labs" aria-label="Open Northstar Labs">
              <ArrowRight size={17} className="text-slate-400 hover:text-slate-700" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div className="text-3xl font-semibold tracking-tight text-slate-900">72%</div>
              <span className="mb-1 text-[11px] text-slate-500">3 of 5 steps complete</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[72%] rounded-full bg-[#579779]" />
            </div>
            <div className="mt-5 space-y-3.5">
              {onboardingSteps.map((step) => (
                <div key={step.label} className="flex items-center gap-2.5">
                  <span
                    className={`flex h-[18px] w-[18px] items-center justify-center rounded-full ${
                      step.done
                        ? "bg-[#eaf4ed] text-[#397659]"
                        : "border border-slate-200 bg-white text-transparent"
                    }`}
                  >
                    <Check size={11} strokeWidth={2.5} />
                  </span>
                  <span className={`text-xs ${step.done ? "text-slate-500" : "text-slate-700"}`}>
                    {step.label}
                  </span>
                  {!step.done && (
                    <span className="ml-auto text-[10px] font-medium text-slate-400">Next</span>
                  )}
                </div>
              ))}
            </div>
            <Link
              href="/clients/northstar-labs"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#246b52] hover:text-[#194d3b]"
            >
              View onboarding
              <ArrowRight size={13} />
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent clients</CardTitle>
              <CardDescription className="mt-1">A quick look at your latest accounts</CardDescription>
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
                  <th className="px-5 py-3 text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.slice(0, 4).map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <Link href={`/clients/${client.id}`} className="flex items-center gap-2.5">
                        <Avatar name={client.initials} size="sm" className={client.color} />
                        <span className="text-xs font-semibold text-slate-800">{client.company}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{client.plan}</td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          client.status === "Active"
                            ? "success"
                            : client.status === "Needs review"
                              ? "warning"
                              : "info"
                        }
                      >
                        {client.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs font-medium tabular-nums text-slate-600">
                      {client.progress}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription className="mt-1">The latest updates from your team</CardDescription>
            </div>
            <Badge variant="outline">Today</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              {onboardingActivity.map((activity, index) => (
                <div key={activity.title} className="flex gap-3">
                  <span className="relative flex w-9 shrink-0 justify-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf5f0] text-[#397659]">
                      {index === 0 ? <Check size={15} /> : <Sparkles size={14} />}
                    </span>
                    {index < onboardingActivity.length - 1 && (
                      <span className="absolute top-9 h-7 border-l border-dashed border-slate-200" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-xs font-medium text-slate-800">{activity.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{activity.client}</p>
                  </div>
                  <span className="shrink-0 pt-0.5 text-[10px] text-slate-400">{activity.time}</span>
                </div>
              ))}
            </div>
            <Link
              href="/clients"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#246b52] hover:text-[#194d3b]"
            >
              See all activity
              <ArrowRight size={13} />
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
