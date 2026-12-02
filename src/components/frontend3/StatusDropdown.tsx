"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { StatusBadge } from "@/components/frontend3/StatusBadge";
import { ApiClientError } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import type { Role, TicketDetail, TicketStatus } from "@/types/helpdesk";

const ALL_STATUSES: TicketStatus[] = [
  "Open",
  "In Progress",
  "Waiting for Customer",
  "Resolved",
  "Closed",
];

interface StatusDropdownProps {
  ticket: TicketDetail;
  currentRole: Role;
  currentUserId: string;
  onTicketUpdated: (updated: TicketDetail) => void;
}

export function StatusDropdown({
  ticket,
  currentRole,
  currentUserId,
  onTicketUpdated,
}: StatusDropdownProps) {
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>(
    ticket.status
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedStatus(ticket.status);
  }, [ticket.status]);

  const isClosed = ticket.status === "Closed";
  const canChangeStatus =
    !isClosed &&
    (currentRole === "Admin" ||
      (currentRole === "Agent" && ticket.assignedAgentId === currentUserId));

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === ticket.status) return;
    setFeedback(null);
    setSelectedStatus(newStatus);
    setSaving(true);
    try {
      const updated = await frontend3Api.changeStatus(ticket.id, newStatus);
      onTicketUpdated(updated);
      setFeedback({
        type: "success",
        text: `Status updated to ${updated.status}.`,
      });
    } catch (err) {
      setSelectedStatus(ticket.status);
      setFeedback({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Could not change status.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <RefreshCw className="h-3.5 w-3.5" />
          Ticket Status
        </h3>
        <StatusBadge status={ticket.status} />
      </div>

      {canChangeStatus ? (
        <div className="space-y-2">
          <label
            htmlFor="status-select"
            className="block text-xs font-medium text-slate-700"
          >
            Change Status
          </label>
          <select
            id="status-select"
            value={selectedStatus}
            disabled={saving}
            onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
          >
            {ALL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-slate-400">
            Setting status to <strong>Closed</strong> locks further edits.
          </p>
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          {isClosed
            ? "This ticket is Closed and cannot change status."
            : currentRole === "Customer"
              ? ticket.status === "Resolved"
                ? "You can reopen this Resolved ticket below if the issue persists."
                : "Support staff updates the ticket status as work progresses."
              : "Take or be assigned this ticket to update its status."}
        </p>
      )}

      {feedback && (
        <div
          className={`mt-2.5 flex items-center gap-1.5 text-xs ${
            feedback.type === "error" ? "text-rose-600" : "text-emerald-700"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

