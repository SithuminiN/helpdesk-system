"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { ticketApi } from "@/lib/api";
import { STATUS_LABELS, type Person, type TicketDetail, type TicketStatus } from "@/types/ticket";

const ALL_STATUSES: TicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
];

export function StatusPanel({
  ticket,
  currentUser,
  onUpdated,
}: {
  ticket: TicketDetail;
  currentUser: Person;
  onUpdated: () => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isClosed = ticket.status === "CLOSED";
  const canEdit =
    !isClosed &&
    (currentUser.role === "ADMIN" ||
      (currentUser.role === "AGENT" && ticket.assignedAgent?.id === currentUser.id));

  const handleChange = async (next: TicketStatus) => {
    setError(null);
    setSaving(true);
    try {
      await ticketApi.changeStatus(ticket.id, next);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change status");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase text-slate-500">Status</span>
        <StatusBadge status={ticket.status} />
      </div>

      {canEdit ? (
        <select
          aria-label="Change ticket status"
          value={ticket.status}
          disabled={saving}
          onChange={(e) => handleChange(e.target.value as TicketStatus)}
          className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-indigo-500"
        >
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      ) : (
        <p className="mt-1 text-xs text-slate-500">
          {isClosed ? "Closed tickets cannot be changed." : "Only assigned Agent or Admin can change status."}
        </p>
      )}

      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

