"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Command,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  PanelTop,
  Search,
  Users,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Team", href: "/team", icon: PanelTop },
];

function Sidebar({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#246b52] text-white">
          <PanelTop size={19} strokeWidth={2.2} />
        </span>
        <span className="text-[17px] font-semibold tracking-tight text-slate-900">
          clientflow
        </span>
      </Link>

      <div className="px-4 pt-6">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1" aria-label="Main navigation">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active =
              href === "/clients"
                ? pathname.startsWith("/clients")
                : pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[#edf5f0] text-[#246b52]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon size={17} strokeWidth={1.8} />
                {label}
                {label === "Clients" && (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-[11px]",
                      active ? "bg-white text-[#246b52]" : "bg-slate-100 text-slate-500",
                    )}
                  >
                    24
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-xl border border-slate-200/80 bg-[#fafbf9] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">Growth plan</span>
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-800">
              68% used
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full w-[68%] rounded-full bg-[#4d9673]" />
          </div>
          <p className="mt-2 text-[11px] leading-5 text-slate-500">
            24 of 35 client spaces used
          </p>
          <Link
            href="/team"
            className="mt-3 inline-flex text-xs font-semibold text-[#246b52] hover:text-[#194d3b]"
          >
            Manage workspace
          </Link>
        </div>
        <div className="mt-4 flex w-full items-center gap-3 rounded-lg p-2 text-left">
          <Avatar name="Alex Morgan" size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-slate-800">
              Alex Morgan
            </span>
            <span className="block truncate text-[11px] text-slate-500">
              alex@clientflow.co
            </span>
          </span>
          <ChevronDown size={15} className="text-slate-400" />
        </div>
      </div>
    </div>
  );
}

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const title =
    pathname === "/dashboard"
      ? "Dashboard"
      : pathname.startsWith("/clients")
        ? "Clients"
        : "Team";

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-slate-200/80 bg-white lg:block">
        <Sidebar pathname={pathname} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-[280px] bg-white shadow-xl">
            <button
              aria-label="Close menu"
              className="absolute right-3 top-5 z-10 rounded-md p-2 text-slate-500 hover:bg-slate-100"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} />
            </button>
            <Sidebar pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={19} />
            </button>
            <span className="text-sm font-semibold text-slate-800">{title}</span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="hidden text-xs text-slate-500 sm:inline">Acme Studio</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/clients"
              className="hidden h-9 w-[220px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-400 hover:border-slate-300 sm:flex"
            >
              <Search size={15} />
              <span className="flex-1">Search clients...</span>
              <span className="flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
                <Command size={10} /> K
              </span>
            </Link>
            <Link
              href="/team"
              aria-label="Messages"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <MessageSquareText size={17} strokeWidth={1.8} />
            </Link>
            <Link
              href="/clients"
              aria-label="Notifications"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={17} strokeWidth={1.8} />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#e28a5c]" />
            </Link>
            <span className="ml-1 border-l border-slate-200 pl-3 sm:pl-4">
              <Avatar name="Alex Morgan" size="sm" />
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 sm:py-8 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
