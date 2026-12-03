"use client";

import Link from "next/link";
import { useCurrentUser } from "@/context/UserContext";

export default function NotificationsPage() {
  const { currentUser, notifications, markRead } = useCurrentUser();

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-1 text-lg font-bold text-slate-900">Notifications</h1>
      <p className="mb-4 text-xs text-slate-500">
        Updates for {currentUser.name} ({currentUser.role})
      </p>

      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
        {notifications.length === 0 ? (
          <p className="p-8 text-center text-xs text-slate-400">
            No notifications yet.
          </p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-center justify-between gap-4 p-4 ${
                !n.isRead ? "bg-indigo-50/40" : ""
              }`}
            >
              <div>
                <p className="text-sm text-slate-800">{n.message}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="rounded border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    Mark read
                  </button>
                )}
                <Link
                  href={`/tickets/${n.ticketId}`}
                  onClick={() => {
                    if (!n.isRead) markRead(n.id);
                  }}
                  className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  View
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

