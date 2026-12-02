"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Bell, Headphones, MessageSquareText, UserCog } from "lucide-react";
import { NotificationBellPanel } from "@/components/frontend3/NotificationBellPanel";
import { RoleBadge } from "@/components/frontend3/StatusBadge";
import { useRole } from "@/context/RoleContext";

export function TopNavBar() {
  const pathname = usePathname();
  const { currentUser, demoUsers, switchUser, unreadCount } = useRole();
  const isStaff =
    currentUser.role === "Agent" || currentUser.role === "Admin";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Headphones className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900">
              HelpDesk Pro
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === "/" || pathname.startsWith("/tickets")
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Tickets
            </Link>

            {isStaff && (
              <Link
                href="/reply-templates"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  pathname.startsWith("/reply-templates")
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Reply Templates
              </Link>
            )}

            <Link
              href="/notifications"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname.startsWith("/notifications")
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              Notifications
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* Demo Role / User Switcher so Frontend 3 permissions can be tested cleanly */}
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <UserCog className="h-3.5 w-3.5 text-slate-500" />
            <label htmlFor="demo-role-switcher" className="sr-only">
              Active User Role
            </label>
            <select
              id="demo-role-switcher"
              value={currentUser.id}
              onChange={(e) => switchUser(e.target.value)}
              className="bg-transparent text-xs font-medium text-slate-800 outline-none"
            >
              {demoUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
            <RoleBadge role={currentUser.role} />
          </div>

          <NotificationBellPanel />
        </div>
      </div>

      {/* Mobile navigation strip */}
      <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-2 md:hidden">
        <Link
          href="/"
          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
            pathname === "/" || pathname.startsWith("/tickets")
              ? "bg-indigo-50 text-indigo-700"
              : "text-slate-600"
          }`}
        >
          Tickets
        </Link>
        {isStaff && (
          <Link
            href="/reply-templates"
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
              pathname.startsWith("/reply-templates")
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600"
            }`}
          >
            Templates
          </Link>
        )}
        <Link
          href="/notifications"
          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
            pathname.startsWith("/notifications")
              ? "bg-indigo-50 text-indigo-700"
              : "text-slate-600"
          }`}
        >
          Notifications ({unreadCount})
        </Link>
      </div>
    </header>
  );
}

