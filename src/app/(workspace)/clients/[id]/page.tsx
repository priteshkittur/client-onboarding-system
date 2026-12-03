import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Circle,
  Mail,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { clients, onboardingSteps } from "@/lib/data";
import { cn } from "@/lib/utils";

type ClientDetailPageProps = {
  params: { id: string };
};

export default function ClientDetailPage({ params }: ClientDetailPageProps) {
  const client = clients.find((item) => item.id === params.id);

  if (!client) notFound();

  const statusVariant =
    client.status === "Active"
      ? "success"
      : client.status === "Needs review"
        ? "warning"
        : "info";

  return (
    <div className="space-y-6">
      <Link
        href="/clients"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft size={14} />
        Back to clients
      </Link>

      <Card>
        <CardContent className="p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <Avatar name={client.initials} size="lg" className={client.color} />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">
                    {client.company}
                  </h1>
                  <Badge variant={statusVariant}>{client.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">{client.plan} plan</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                  <a href={`mailto:${client.email}`} className="inline-flex items-center gap-1.5 hover:text-[#246b52]">
                    <Mail size={14} />
                    {client.email}
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Client since {client.joined}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <a href={`mailto:${client.email}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                <Mail size={14} />
                Message
              </a>
            </div>
          </div>
          <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Primary contact</p>
              <p className="mt-2 text-sm font-medium text-slate-800">{client.contact}</p>
              <p className="mt-1 text-xs text-slate-500">{client.email}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Onboarding progress</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#559476]"
                    style={{ width: `${client.progress}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-slate-800">{client.progress}%</span>
              </div>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Next step</p>
              <p className="mt-2 text-sm font-medium text-slate-800">{client.nextStep}</p>
              <p className="mt-1 text-xs text-slate-500">Assigned to Jamie Rivera</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Onboarding checklist</CardTitle>
            <CardDescription>Make sure everything is ready for a great start.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {onboardingSteps.map((step, index) => (
                <div key={step.label} className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-slate-50">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full ${
                      index < Math.round((client.progress / 100) * onboardingSteps.length)
                        ? "bg-[#edf5f0] text-[#397659]"
                        : "border border-slate-200 text-slate-300"
                    }`}
                  >
                    {index < Math.round((client.progress / 100) * onboardingSteps.length) ? (
                      <Check size={13} />
                    ) : (
                      <Circle size={7} fill="currentColor" />
                    )}
                  </span>
                  <span className="flex-1 text-sm text-slate-700">{step.label}</span>
                  <span className="text-[11px] text-slate-400">
                    {index < Math.round((client.progress / 100) * onboardingSteps.length)
                      ? "Complete"
                      : index === Math.round((client.progress / 100) * onboardingSteps.length)
                        ? "In progress"
                        : "Upcoming"}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account team</CardTitle>
            <CardDescription>People working with {client.company}.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Jamie Rivera", role: "Client success" },
                { name: "Taylor Kim", role: "Project manager" },
              ].map((member) => (
                <div key={member.name} className="flex items-center gap-3">
                  <Avatar name={member.name} size="sm" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-800">{member.name}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{member.role}</p>
                  </div>
                  <a
                    href={`mailto:${member.name.toLowerCase().replace(" ", ".")}@clientflow.co`}
                    aria-label={`Email ${member.name}`}
                    className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Mail size={15} />
                  </a>
                </div>
              ))}
            </div>
            <Link
              href="/team"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#246b52] hover:underline"
            >
              View team
              <ArrowRight size={13} />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
