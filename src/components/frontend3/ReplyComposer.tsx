"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  EyeOff,
  Info,
  Lock,
  Send,
  Sparkles,
} from "lucide-react";
import { ApiClientError } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import type { ReplyTemplate, Role, TicketDetail } from "@/types/helpdesk";

interface ReplyComposerProps {
  ticket: TicketDetail;
  currentRole: Role;
  currentUserId: string;
  onTicketUpdated: (updated: TicketDetail) => void;
}

export function ReplyComposer({
  ticket,
  currentRole,
  currentUserId,
  onTicketUpdated,
}: ReplyComposerProps) {
  const [message, setMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Saved Reply Templates (E5) — staff only
  const isStaff = currentRole === "Agent" || currentRole === "Admin";
  const [templates, setTemplates] = useState<ReplyTemplate[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  // Reset internal note toggle if switching to Customer
  useEffect(() => {
    if (!isStaff) {
      setIsInternal(false);
      setShowTemplates(false);
    }
  }, [isStaff]);

  const handleOpenTemplates = async () => {
    const next = !showTemplates;
    setShowTemplates(next);
    if (next && templates.length === 0) {
      setLoadingTemplates(true);
      try {
        const list = await frontend3Api.getReplyTemplates();
        setTemplates(list);
      } catch {
        // Ignore silent load error; handled in template manager
      } finally {
        setLoadingTemplates(false);
      }
    }
  };

  const applyTemplate = (tpl: ReplyTemplate) => {
    const interpolated = tpl.body
      .replace(/\{\{customerName\}\}/g, ticket.customer.name)
      .replace(/\{\{ticketNumber\}\}/g, ticket.ticketNumber);
    setMessage((prev) =>
      prev.trim() ? `${prev.trimEnd()}\n\n${interpolated}` : interpolated
    );
    setShowTemplates(false);
    setError(null);
  };

  const isClosed = ticket.status === "Closed";
  const isUnassignedAgentBlocked =
    currentRole === "Agent" && ticket.assignedAgentId !== currentUserId;
  const isDisabled = isClosed || isUnassignedAgentBlocked || submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusNote(null);

    const trimmed = message.trim();
    if (!trimmed) {
      setError("Reply message is required.");
      return;
    }

    setSubmitting(true);
    try {
      const wasWaiting = ticket.status === "Waiting for Customer";
      const result = await frontend3Api.addReply(ticket.id, {
        message: trimmed,
        isInternal: isStaff ? isInternal : false,
      });

      setMessage("");
      setIsInternal(false);
      onTicketUpdated(result.ticket);

      if (
        currentRole === "Customer" &&
        wasWaiting &&
        result.ticket.status === "In Progress"
      ) {
        setStatusNote(
          "Your reply was posted and ticket status automatically returned to In Progress."
        );
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Failed to send reply. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isClosed) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">
        <Lock className="mx-auto mb-1.5 h-5 w-5 text-slate-400" />
        Replies are disabled because this ticket is <strong>Closed</strong>.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-xl border p-4 transition-colors ${
        isInternal
          ? "border-amber-300 bg-amber-50/70"
          : "border-slate-200 bg-white"
      }`}
    >
      {/* Top toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            {isInternal ? "Add Internal Note" : "Write a Reply"}
          </h3>

          {isStaff && (
            <button
              type="button"
              onClick={() => setIsInternal((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                isInternal
                  ? "border-amber-400 bg-amber-200/80 text-amber-950"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              {isInternal ? "Internal Note: ON" : "Internal Note: OFF"}
            </button>
          )}
        </div>

        {isStaff && (
          <div className="relative">
            <button
              type="button"
              onClick={handleOpenTemplates}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
              Saved Templates
            </button>

            {showTemplates && (
              <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-100 px-2 py-1.5">
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                    Insert Reply Template
                  </span>
                  <Link
                    href="/reply-templates"
                    className="text-[11px] font-medium text-indigo-600 hover:underline"
                  >
                    Manage
                  </Link>
                </div>

                {loadingTemplates ? (
                  <p className="px-2 py-4 text-center text-xs text-slate-400">
                    Loading templates...
                  </p>
                ) : templates.length === 0 ? (
                  <p className="px-2 py-4 text-center text-xs text-slate-400">
                    No saved templates yet.
                  </p>
                ) : (
                  <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto">
                    {templates.map((tpl) => (
                      <li key={tpl.id}>
                        <button
                          type="button"
                          onClick={() => applyTemplate(tpl)}
                          className="w-full rounded-lg px-2.5 py-2 text-left hover:bg-indigo-50/70"
                        >
                          <p className="text-xs font-semibold text-slate-800">
                            {tpl.title}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                            {tpl.body}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contextual banners */}
      {isInternal && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-100/80 px-3 py-2 text-xs text-amber-900">
          <EyeOff className="h-4 w-4 shrink-0" />
          <span>
            <strong>Staff-only internal note:</strong> Customers will never see
            this message.
          </span>
        </div>
      )}

      {currentRole === "Customer" &&
        ticket.status === "Waiting for Customer" && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800">
            <Info className="h-4 w-4 shrink-0" />
            <span>
              This ticket is <strong>Waiting for Customer</strong>. Sending a
              reply will automatically move it back to{" "}
              <strong>In Progress</strong>.
            </span>
          </div>
        )}

      {isUnassignedAgentBlocked && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <Info className="h-4 w-4 shrink-0" />
          <span>
            {ticket.assignedAgentId === null
              ? "This ticket is in the unassigned queue. Click 'Take from Queue' in the Assignment panel to reply."
              : `This ticket is currently assigned to ${ticket.assignedAgent?.name}. Reassign it to yourself to reply.`}
          </span>
        </div>
      )}

      <textarea
        rows={4}
        value={message}
        disabled={isDisabled}
        onChange={(e) => {
          setMessage(e.target.value);
          if (error) setError(null);
        }}
        placeholder={
          isInternal
            ? "Write an internal note for Agents and Admin..."
            : "Type your reply..."
        }
        className={`w-full resize-y rounded-lg border px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 ${
          isInternal
            ? "border-amber-300 bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
            : "border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        }`}
      />

      {error && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {statusNote && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>{statusNote}</span>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] text-slate-400">
          {isStaff
            ? isInternal
              ? "Saved as private staff note"
              : "Visible to customer & triggers reply notification"
            : "Visible to support team"}
        </span>

        <button
          type="submit"
          disabled={isDisabled}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isInternal
              ? "bg-amber-600 hover:bg-amber-700"
              : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          <Send className="h-3.5 w-3.5" />
          {submitting
            ? "Sending..."
            : isInternal
              ? "Post Internal Note"
              : "Send Reply"}
        </button>
      </div>
    </form>
  );
}

