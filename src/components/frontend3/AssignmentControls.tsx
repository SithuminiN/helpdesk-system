"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Hand, UserCheck, Users } from "lucide-react";
import { ApiClientError } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import type { Role, TicketDetail, UserSummary } from "@/types/helpdesk";

interface AssignmentControlsProps {
  ticket: TicketDetail;
  currentRole: Role;
  currentUserId: string;
  onTicketUpdated: (updated: TicketDetail) => void;
}

export function AssignmentControls({
  ticket,
  currentRole,
  currentUserId,
  onTicketUpdated,
}: AssignmentControlsProps) {
  const [agents, setAgents] = useState<UserSummary[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    ticket.assignedAgentId || ""
  );
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedAgentId(ticket.assignedAgentId || "");
  }, [ticket.assignedAgentId]);

  useEffect(() => {
    if (currentRole === "Customer") return;
    frontend3Api
      .getAgents()
      .then(setAgents)
      .catch(() => setAgents([]));
  }, [currentRole]);

  const isClosed = ticket.status === "Closed";
  const isUnassigned = ticket.assignedAgentId === null;
  const isAssignedToMe = ticket.assignedAgentId === currentUserId;

  const canTakeFromQueue =
    currentRole === "Agent" && isUnassigned && !isClosed;

  const canReassign =
    !isClosed &&
    (currentRole === "Admin" || (currentRole === "Agent" && isAssignedToMe));

  const handleAssign = async (agentId: string | null) => {
    setFeedback(null);
    setLoading(true);
    try {
      const updated = await frontend3Api.assignTicket(ticket.id, agentId);
      onTicketUpdated(updated);
      setFeedback({
        type: "success",
        text: agentId
          ? `Assigned to ${updated.assignedAgent?.name}.`
          : "Ticket moved back to unassigned queue.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to update assignment.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Users className="h-3.5 w-3.5" />
          Assignment
        </h3>
        {ticket.assignedAgent ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
            <UserCheck className="h-3 w-3" />
            {ticket.assignedAgent.name}
          </span>
        ) : (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
            Unassigned Queue
          </span>
        )}
      </div>

      {/* Take from Queue button for Agent (ASG-2) */}
      {canTakeFromQueue && (
        <button
          type="button"
          disabled={loading}
          onClick={() => handleAssign(currentUserId)}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <Hand className="h-3.5 w-3.5" />
          {loading ? "Claiming..." : "Take from Queue"}
        </button>
      )}

      {/* Assign / Reassign selector (ASG-1, ASG-3) */}
      {currentRole === "Customer" ? (
        <p className="text-xs text-slate-500">
          {ticket.assignedAgent
            ? `Handled by ${ticket.assignedAgent.name}`
            : "Waiting for an agent to pick up your ticket."}
        </p>
      ) : canReassign ? (
        <div className="space-y-2">
          <label
            htmlFor="assignee-select"
            className="block text-xs font-medium text-slate-700"
          >
            {currentRole === "Admin"
              ? "Assign / Reassign Agent"
              : "Reassign Own Ticket"}
          </label>
          <div className="flex gap-2">
            <select
              id="assignee-select"
              value={selectedAgentId}
              disabled={loading}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              {currentRole === "Admin" && (
                <option value="">-- Unassigned --</option>
              )}
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                  {agent.id === currentUserId ? " (You)" : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={
                loading ||
                (selectedAgentId || null) === (ticket.assignedAgentId || null)
              }
              onClick={() => handleAssign(selectedAgentId || null)}
              className="shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          {isClosed
            ? "Assignment cannot be changed on a Closed ticket."
            : ticket.assignedAgent
              ? `Assigned to ${ticket.assignedAgent.name}.`
              : "Take from queue to work on this ticket."}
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

