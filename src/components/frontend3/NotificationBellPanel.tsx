"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  MessageSquare,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { formatRelativeTime } from "@/lib/formatDate";
import type { NotificationItem } from "@/types/helpdesk";

function getNotifIcon(type: NotificationItem["type"]) {
  switch (type) {
    case "assignment":
      return <UserCheck className="h-4 w-4 text-indigo-600" />;
    case "reply":
      return <MessageSquare className="h-4 w-4 text-emerald-600" />;
    case "status":
      return <RefreshCw className="h-4 w-4 text-amber-600" />;
  }
}

export function NotificationBellPanel() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useRole();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllNotificationsRead()}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-400">
                No notifications for this user.
              </p>
            ) : (
              notifications.slice(0, 6).map((notif) => (
                <Link
                  key={notif.id}
                  href={`/tickets/${notif.ticketId}`}
                  onClick={() => {
                    if (!notif.isRead) markNotificationRead(notif.id);
                    setOpen(false);
                  }}
                  className={`flex items-start gap-3 px-4 py-3 transition hover:bg-slate-50 ${
                    !notif.isRead ? "bg-indigo-50/40" : "bg-white"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {getNotifIcon(notif.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs leading-relaxed ${
                        !notif.isRead
                          ? "font-semibold text-slate-900"
                          : "text-slate-600"
                      }`}
                    >
                      {notif.message}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatRelativeTime(notif.createdAt)}
                    </p>
                  </div>
                  {!notif.isRead && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                  )}
                </Link>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-2.5 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

