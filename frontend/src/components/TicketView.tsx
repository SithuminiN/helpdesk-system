"use client";

import { useCallback, useEffect, useState } from "react";
import { AssignmentPanel } from "@/components/AssignmentPanel";
import { ConversationThread } from "@/components/ConversationThread";
import { HistoryTimeline } from "@/components/HistoryTimeline";
import { ReopenRatingPanel } from "@/components/ReopenRatingPanel";
import { ReplyBox } from "@/components/ReplyBox";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusPanel } from "@/components/StatusPanel";
import { useCurrentUser } from "@/context/UserContext";
import { ticketApi } from "@/lib/api";
import { STATUS_LABELS, type TicketDetail, type TicketSummary } from "@/types/ticket";

export function TicketView({ initialTicketId }: { initialTicketId?: number }) {
  const { currentUser, refreshNotifications } = useCurrentUser();
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(
    initialTicketId || null
  );
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [tab, setTab] = useState<"conversation" | "history">("conversation");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    const list = await ticketApi.getTickets();
    setTickets(list);
    setSelectedId((prev) => {
      if (initialTicketId && list.some((t) => t.id === initialTicketId)) {
        return initialTicketId;
      }
      if (prev && list.some((t) => t.id === prev)) return prev;
      return list[0]?.id ?? null;
    });
  }, [initialTicketId]);

  const loadDetail = useCallback(async (id: number | null) => {
    if (!id) {
      setTicket(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await ticketApi.getTicket(id);
      setTicket(data);
    } catch (err) {
      setTicket(null);
      setError(err instanceof Error ? err.message : "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [currentUser.id, loadList]);

  useEffect(() => {
    loadDetail(selectedId);
  }, [selectedId, currentUser.id, loadDetail]);

  const reloadAll = async () => {
    await Promise.all([loadList(), loadDetail(selectedId), refreshNotifications()]);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      {/* Simple Ticket Picker */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <label htmlFor="ticket-select" className="text-sm font-medium text-slate-700">
          Ticket:
        </label>
        <select
          id="ticket-select"
          value={selectedId ?? ""}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 sm:max-w-lg"
        >
          {tickets.map((t) => (
            <option key={t.id} value={t.id}>
              {t.ticketNumber} — {t.title} ({STATUS_LABELS[t.status]})
            </option>
          ))}
        </select>
      </div>

      {loading && !ticket ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading ticket...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : !ticket ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No tickets found.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Conversation Column */}
          <div className="space-y-4 md:col-span-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-600">
                  {ticket.ticketNumber}
                </span>
                <StatusBadge status={ticket.status} />
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {ticket.priority.name}
                </span>
              </div>
              <h1 className="mt-2 text-lg font-bold text-slate-900">
                {ticket.title}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Customer: {ticket.customer.name} &middot; Category:{" "}
                {ticket.category.name}
              </p>
            </div>

            <div className="flex gap-4 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setTab("conversation")}
                className={`border-b-2 pb-2 text-sm font-medium ${
                  tab === "conversation"
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500"
                }`}
              >
                Conversation
              </button>
              {currentUser.role !== "CUSTOMER" && (
                <button
                  type="button"
                  onClick={() => setTab("history")}
                  className={`border-b-2 pb-2 text-sm font-medium ${
                    tab === "history"
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500"
                  }`}
                >
                  History ({ticket.history?.length ?? 0})
                </button>
              )}
            </div>

            {tab === "conversation" ? (
              <>
                <ConversationThread
                  ticket={ticket}
                  viewerRole={currentUser.role}
                />
                <ReopenRatingPanel
                  ticket={ticket}
                  currentUser={currentUser}
                  onUpdated={reloadAll}
                />
                <ReplyBox
                  ticket={ticket}
                  currentUser={currentUser}
                  onUpdated={reloadAll}
                />
              </>
            ) : (
              <HistoryTimeline history={ticket.history} />
            )}
          </div>

          {/* Right Controls Column */}
          <div className="space-y-4">
            <StatusPanel
              ticket={ticket}
              currentUser={currentUser}
              onUpdated={reloadAll}
            />
            <AssignmentPanel
              ticket={ticket}
              currentUser={currentUser}
              onUpdated={reloadAll}
            />
          </div>
        </div>
      )}
    </div>
  );
}

