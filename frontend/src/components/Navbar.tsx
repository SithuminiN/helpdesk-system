"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, Headphones, MessageSquare } from "lucide-react";
import { useCurrentUser } from "@/context/UserContext";
import { useEffect, useState } from "react";
import { clearSession, getStoredUser, type AuthUser } from "@/lib/auth";

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, users, switchUser, unreadCount } = useCurrentUser();
  const isStaff = currentUser.role === "AGENT" || currentUser.role === "ADMIN";

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  useEffect(() => setAuthUser(getStoredUser()), [pathname]);
  const logout = () => {
    clearSession();
    setAuthUser(null);
    window.location.href = "/login";
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
            <Headphones className="h-5 w-5 text-indigo-600" />
            <span>HelpDesk Pro</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                pathname === "/" || pathname.startsWith("/tickets")
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Tickets
            </Link>

            {isStaff && (
              <Link
                href="/reply-templates"
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                  pathname.startsWith("/reply-templates")
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Reply Templates
              </Link>
            )}

            <Link
              href="/notifications"
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${
                pathname.startsWith("/notifications")
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Bell className="h-4 w-4" />
              Notifications
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="user-switcher" className="text-xs text-slate-500">
            User:
          </label>
          <select
            id="user-switcher"
            value={currentUser.id}
            onChange={(e) => switchUser(Number(e.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-indigo-500"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
            {authUser ? (
          <>
            <span className="text-xs text-slate-600">{authUser.name}</span>
            <button onClick={logout} className="rounded border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="rounded bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white">
            Login
          </Link>
        )}
        </div>
      </div>
    </header>
  );
}

