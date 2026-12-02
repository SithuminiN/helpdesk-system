"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  History,
  Inbox,
  MessageSquare,
  Paperclip,
  Tag,
  User,
} from "lucide-react";
import { AssignmentControls } from "@/components/frontend3/AssignmentControls";
import { ConversationThread } from "@/components/frontend3/ConversationThread";
import { ReopenAndRatingPanel } from "@/components/frontend3/ReopenAndRatingPanel";
import { ReplyComposer } from "@/components/frontend3/ReplyComposer";
import {
  PriorityBadge,
  StatusBadge,
} from "@/components/frontend3/StatusBadge";
import { StatusDropdown } from "@/components/frontend3/StatusDropdown";
import { TicketHistoryTimeline } from "@/components/frontend3/TicketHistoryTimeline";
import { useRole } from "@/context/RoleContext";
import { ApiClientError } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import { formatLocalDateTime, formatRelativeTime } from "@/lib/formatDate";
import type { TicketDetail, TicketSummary } from "@/types/helpdesk";

interface TicketConversationWorkspaceProps {
  initialTicketId?: string;
}

export function TicketConversationWorkspace({
  initialTicketId,
}: TicketConversationWorkspaceProps) {
  const { currentUser, refreshNotifications } = useRole();

  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>(
    initialTicketId || ""
  );
  const [ticketDetail, setTicketDetail] = useState<TicketDetail | null>(null);
  const [activeTab, setActiveTab] = useState<"conversation" | "history">(
    "conversation"
  );
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTicketList = useCallback(async () => {
    setLoadingList(true);
    try {
      const list = await frontend3Api.getTickets();
      setTickets(list);
      setSelectedId((prev) => {
        if (initialTicketId && list.some((t) => t.id === initialTicketId)) {
          return initialTicketId;
        }
        if (prev && list.some((t) => t.id === prev)) {
          return prev;
        }
        return list[0]?.id || "";
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load tickets."
      );
    } finally {
      setLoadingList(false);
    }
  }, [initialTicketId]);

  const loadTicketDetail = useCallback(async (id: string) => {
    if (!id) {
      setTicketDetail(null);
      return;
    }
    setLoadingDetail(true);
    setError(null);
    try {
      const detail = await frontend3Api.getTicketById(id);
      setTicketDetail(detail);
    } catch (err) {
      setTicketDetail(null);
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load ticket conversation."
      );
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    loadTicketList();
  }, [currentUser.id, loadTicketList]);

  useEffect(() => {
    if (selectedId) {
      loadTicketDetail(selectedId);
    }
  }, [selectedId, currentUser.id, loadTicketDetail]);

  const handleTicketUpdated = (updated: TicketDetail) => {
    setTicketDetail(updated);
    setTickets((prev) =>
      prev.map((item) =>
        item.id === updated.id
          ? {
              ...item,
              status: updated.status,
              assignedAgent: updated.assignedAgent,
              updatedAt: updated.updatedAt,
              isOverdue: updated.isOverdue,
              replyCount: updated.replies.length,
            }
          : item
      )
    );
    refreshNotifications();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ticket Selector Sidebar (to switch between states & test Frontend 3 workflows) */}
        <aside className="lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-indigo-600" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Tickets
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {tickets.length}
              </span>
            </div>

            {loadingList ? (
              <div className="p-4 text-center text-xs text-slate-400">
                Loading tickets...
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No tickets visible for {currentUser.role}.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {tickets.map((t) => {
                  const isActive = t.id === selectedId;
                  return (
                    <li key={t.id}>
                      <Link
                        href={`/tickets/${t.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedId(t.id);
                          window.history.replaceState(
                            null,
                            "",
                            `/tickets/${t.id}`
                          );
                        }}
                        className={`block px-4 py-3 transition ${
                          isActive
                            ? "border-l-4 border-l-indigo-600 bg-indigo-50/50"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-indigo-700">
                            {t.ticketNumber}
                          </span>
                          <StatusBadge status={t.status} />
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs font-medium text-slate-800">
                          {t.title}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400">
                          <span>
                            {t.assignedAgent
                              ? t.assignedAgent.name.split(" ")[0]
                              : "Unassigned"}
                          </span>
                          <div className="flex items-center gap-2">
                            {t.isOverdue && (
                              <span className="font-semibold text-rose-600">
                                Overdue
                              </span>
                            )}
                            <span>{formatRelativeTime(t.updatedAt)}</span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Main Conversation + Assignment Area */}
        <section className="lg:col-span-9">
          {loadingDetail && !ticketDetail ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading ticket conversation...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
              <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-rose-500" />
              <p className="text-sm font-semibold text-rose-800">{error}</p>
              <p className="mt-1 text-xs text-rose-600">
                Select another ticket from the left panel or switch your demo
                user role in the top bar.
              </p>
            </div>
          ) : !ticketDetail ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Select a ticket to view its conversation and assignment details.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Ticket Header Card */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                        {ticketDetail.ticketNumber}
                      </span>
                      <StatusBadge status={ticketDetail.status} />
                      <PriorityBadge priority={ticketDetail.priority.name} />
                      {ticketDetail.isOverdue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          <AlertTriangle className="h-3 w-3" />
                          SLA Overdue
                        </span>
                      )}
                    </div>
                    <h1 className="text-lg font-bold text-slate-900">
                      {ticketDetail.title}
                    </h1>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    Customer:{" "}
                    <strong className="text-slate-700">
                      {ticketDetail.customer.name}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-slate-400" />
                    Category:{" "}
                    <strong className="text-slate-700">
                      {ticketDetail.category.name}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Created:{" "}
                    <strong className="text-slate-700">
                      {formatLocalDateTime(ticketDetail.createdAt)}
                    </strong>
                  </span>
                  {ticketDetail.dueAt && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      SLA Due:{" "}
                      <strong
                        className={
                          ticketDetail.isOverdue
                            ? "text-rose-600"
                            : "text-slate-700"
                        }
                      >
                        {formatLocalDateTime(ticketDetail.dueAt)}
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              {/* Conversation + Controls Grid */}
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Left 8 cols: Conversation / History / Reopen & Rating */}
                <div className="space-y-4 lg:col-span-8">
                  {/* Tab Switcher */}
                  <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab("conversation")}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        activeTab === "conversation"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Conversation ({ticketDetail.replies.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("history")}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        activeTab === "history"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <History className="h-3.5 w-3.5" />
                      Ticket History ({ticketDetail.history.length})
                    </button>
                  </div>

                  {activeTab === "conversation" ? (
                    <>
                      <ConversationThread
                        ticket={ticketDetail}
                        viewerRole={currentUser.role}
                        currentUserId={currentUser.id}
                      />

                      <ReopenAndRatingPanel
                        ticket={ticketDetail}
                        currentRole={currentUser.role}
                        currentUserId={currentUser.id}
                        onTicketUpdated={handleTicketUpdated}
                      />

                      <ReplyComposer
                        ticket={ticketDetail}
                        currentRole={currentUser.role}
                        currentUserId={currentUser.id}
                        onTicketUpdated={handleTicketUpdated}
                      />
                    </>
                  ) : (
                    <TicketHistoryTimeline history={ticketDetail.history} />
                  )}
                </div>

                {/* Right 4 cols: Status Dropdown, Assignment Controls, Attachments summary */}
                <div className="space-y-4 lg:col-span-4">
                  <StatusDropdown
                    ticket={ticketDetail}
                    currentRole={currentUser.role}
                    currentUserId={currentUser.id}
                    onTicketUpdated={handleTicketUpdated}
                  />

                  <AssignmentControls
                    ticket={ticketDetail}
                    currentRole={currentUser.role}
                    currentUserId={currentUser.id}
                    onTicketUpdated={handleTicketUpdated}
                  />

                  {/* Attachments (only shown when ticket has attachments) */}
                  {ticketDetail.attachments.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <Paperclip className="h-3.5 w-3.5" />
                        Attachments ({ticketDetail.attachments.length})
                      </h3>
                      <ul className="space-y-2">
                        {ticketDetail.attachments.map((att) => (
                          <li
                            key={att.id}
                            className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2 text-xs"
                          >
                            <span className="truncate font-medium text-slate-700">
                              {att.fileName}
                            </span>
                            <span className="ml-2 shrink-0 text-[10px] uppercase text-slate-400">
                              {att.fileType.split("/")[1] || "file"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

