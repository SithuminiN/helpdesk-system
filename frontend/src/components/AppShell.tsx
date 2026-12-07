"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Headphones, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCurrentUser } from "@/context/UserContext";
import { NAV_ITEMS, PUBLIC_PATHS, canAccess, isActive } from "@/lib/navigation";
import { NotificationBell } from "@/components/NotificationBell";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { unreadCount } = useCurrentUser();
  const [open, setOpen] = useState(false);

  const isPublic = PUBLIC_PATHS.includes(pathname);

  // Route guard
  useEffect(() => {
    if (loading) return;
    if (!user && !isPublic) router.replace("/login");
    if (user && isPublic) router.replace("/");
  }, [user, loading, isPublic, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (loading) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;
  }

  // Login / register pages: no sidebar
  if (isPublic) return <>{children}</>;
  if (!user) return null; // redirecting

  const items = NAV_ITEMS.filter((n) => n.roles.includes(user.role));

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-60 transform border-r border-slate-200 bg-white transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-4 font-bold text-slate-900">
          <Headphones className="h-5 w-5 text-indigo-600" />
          HelpDesk Pro
        </div>
        <nav className="space-y-1 p-3">
          {items.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                isActive(pathname, href)
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {href === "/notifications" && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-20 bg-black/30 md:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
          <button
            type="button"
            className="md:hidden"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="hidden text-sm text-slate-500 md:block">Helpdesk and Ticketing System</span>
          
          <div className="flex items-center gap-3">
             <NotificationBell />
            <div className="text-right leading-tight">
              <p className="text-xs font-semibold text-slate-900">{user.name}</p>
              <p className="text-[11px] text-slate-500">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </header>

        <main className="flex-1">
          {canAccess(pathname, user.role) ? (
            children
          ) : (
            <div className="mx-auto max-w-xl p-10 text-center text-sm text-rose-700">
              You do not have permission to view this page.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}