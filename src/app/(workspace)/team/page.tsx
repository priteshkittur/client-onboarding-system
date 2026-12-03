import Link from "next/link";
import { ArrowUpRight, Mail, UserPlus, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { teamMembers } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function TeamPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">People make the difference</p>
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">Team</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Manage the people helping your clients succeed.
          </p>
        </div>
        <a
          href="mailto:team@clientflow.co?subject=Join%20my%20Clientflow%20workspace"
          className={cn(buttonVariants(), "w-fit")}
        >
          <UserPlus size={16} />
          Invite teammate
        </a>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Team members", value: "4", icon: Users, note: "across your workspace" },
          { label: "Client coverage", value: "31", icon: ArrowUpRight, note: "active assignments" },
          { label: "Pending invites", value: "1", icon: Mail, note: "awaiting a response" },
        ].map(({ label, value, icon: Icon, note }) => (
          <Card key={label}>
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-[26px] font-semibold tracking-tight text-slate-900">{value}</p>
                <p className="mt-1 text-[11px] text-slate-400">{note}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf5f0] text-[#397659]">
                <Icon size={17} strokeWidth={1.8} />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Workspace members</CardTitle>
            <CardDescription className="mt-1">Team members with access to this workspace.</CardDescription>
          </div>
          <Badge variant="outline">4 members</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-[#fbfcfb] text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                <th className="px-5 py-3.5">Member</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Assigned clients</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers.map((member) => (
                <tr key={member.email} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={member.name} size="sm" />
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{member.name}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">{member.role}</td>
                  <td className="px-4 py-4 text-xs text-slate-600">{member.clients} clients</td>
                  <td className="px-4 py-4">
                    <Badge variant={member.status === "Active" ? "success" : "warning"}>
                      {member.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <a
                      href={`mailto:${member.email}`}
                      aria-label={`Email ${member.name}`}
                      className="inline-flex rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Mail size={16} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Need more hands?</h2>
            <p className="mt-1 text-xs text-slate-500">
              Grow your team and make sure every client gets the attention they deserve.
            </p>
          </div>
          <Link href="/clients" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
            View client assignments
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
