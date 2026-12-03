"use client";

import { useEffect, useState } from "react";
import { ticketApi } from "@/lib/api";
import type { Person, TicketDetail } from "@/types/ticket";

export function AssignmentPanel({
  ticket,
  currentUser,
  onUpdated,
}: {
  ticket: TicketDetail;
  currentUser: Person;
  onUpdated: () => Promise<void>;
}) {
  const [agents, setAgents] = useState<Person[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    ticket.assignedAgent ? String(ticket.assignedAgent.id) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAgentId(ticket.assignedAgent ? String(ticket.assignedAgent.id) : "");
  }, [ticket.assignedAgent]);

  useEffect(() => {
    if (currentUser.role === "CUSTOMER") return;
    ticketApi.getAgents().then(setAgents).catch(() => setAgents([]));
  }, [currentUser.role]);

  const isClosed = ticket.status === "CLOSED";
  const isUnassigned = !ticket.assignedAgent;
  const canTake = currentUser.role === "AGENT" && isUnassigned && !isClosed;
  const canReassign =
    !isClosed &&
    (currentUser.role === "ADMIN" ||
      (currentUser.role === "AGENT" && ticket.assignedAgent?.id === currentUser.id));

  const assign = async (agentId: number) => {
    setError(null);
    setSaving(true);
    try {
      await ticketApi.assignTicket(ticket.id, agentId);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assignment failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase text-slate-500">
          Assigned Agent
        </span>
        <span className="text-xs font-medium text-slate-800">
          {ticket.assignedAgent ? ticket.assignedAgent.name : "Unassigned"}
        </span>
      </div>

      {canTake && (
        <button
          type="button"
          disabled={saving}
          onClick={() => assign(currentUser.id)}
          className="mb-3 w-full rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? "Taking..." : "Take from Queue"}
        </button>
      )}

      {canReassign && (
        <div className="flex gap-2">
          <select
            aria-label="Assign agent"
            value={selectedAgentId}
            disabled={saving}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
          >
            <option value="">Select agent...</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={
              saving ||
              !selectedAgentId ||
              Number(selectedAgentId) === ticket.assignedAgent?.id
            }
            onClick={() => assign(Number(selectedAgentId))}
            className="rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Assign
          </button>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

