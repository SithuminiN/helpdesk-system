"use client";

import Link from "next/link";
import {
  Bell,
  CheckCheck,
  MessageSquare,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { formatLocalDateTime } from "@/lib/formatDate";
import type { NotificationItem } from "@/types/helpdesk";

function getIcon(type: NotificationItem["type"]) {
  switch (type) {
    case "assignment":
      return <UserCheck className="h-4 w-4 text-indigo-600" />;
    case "reply":
      return <MessageSquare className="h-4 w-4 text-emerald-600" />;
    case "status":
      return <RefreshCw className="h-4 w-4 text-amber-600" />;
  }
}

export default function NotificationsPage() {
  const {
    currentUser,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useRole();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Bell className="h-5 w-5 text-indigo-600" />
            Notifications
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Assignment, reply, and status change alerts for{" "}
            <strong>{currentUser.name}</strong> ({currentUser.role}).
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read ({unreadCount})
          </button>
        )}
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {notifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="mx-auto mb-2 h-7 w-7 text-slate-300" />
            <p className="text-sm font-medium text-slate-600">
              No notifications yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Replies, status updates, and ticket assignments will appear here.
            </p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 ${
                !notif.isRead ? "bg-indigo-50/40" : "bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg border border-slate-200 bg-white p-2">
                  {getIcon(notif.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {notif.ticketNumber}
                    </span>
                    <span className="text-[11px] capitalize text-slate-400">
                      {notif.type}
                    </span>
                    {!notif.isRead && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-800">{notif.message}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatLocalDateTime(notif.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(notif.id)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Mark read
                  </button>
                )}
                <Link
                  href={`/tickets/${notif.ticketId}`}
                  onClick={() => {
                    if (!notif.isRead) markNotificationRead(notif.id);
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Open Ticket
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

