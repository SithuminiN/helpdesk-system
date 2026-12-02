"use client";

import { EyeOff, Lock, MessageSquare, User } from "lucide-react";
import { RoleBadge } from "@/components/frontend3/StatusBadge";
import { formatLocalDateTime } from "@/lib/formatDate";
import type { Role, TicketDetail, TicketReply } from "@/types/helpdesk";

interface ConversationThreadProps {
  ticket: TicketDetail;
  viewerRole: Role;
  currentUserId: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

function ReplyCard({
  reply,
  isSelf,
}: {
  reply: TicketReply;
  isSelf: boolean;
}) {
  if (reply.isInternal) {
    return (
      <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/80 p-4 shadow-xs">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-200 text-xs font-bold text-amber-900">
              {getInitials(reply.authorName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {reply.authorName}
                </span>
                <RoleBadge role={reply.authorRole} />
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  <EyeOff className="h-3 w-3" />
                  Internal Note (Staff Only)
                </span>
              </div>
            </div>
          </div>
          <time
            dateTime={reply.createdAt}
            className="text-xs text-amber-900/75"
          >
            {formatLocalDateTime(reply.createdAt)}
          </time>
        </div>
        <p className="whitespace-pre-wrap pl-10.5 text-sm leading-relaxed text-slate-800">
          {reply.message}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-4 shadow-xs ${
        isSelf
          ? "border-indigo-200 bg-indigo-50/40"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
              reply.authorRole === "Customer"
                ? "bg-teal-100 text-teal-800"
                : "bg-indigo-100 text-indigo-800"
            }`}
          >
            {getInitials(reply.authorName)}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">
              {reply.authorName}
            </span>
            <RoleBadge role={reply.authorRole} />
            {isSelf && (
              <span className="text-[11px] font-medium text-indigo-600">
                (You)
              </span>
            )}
          </div>
        </div>
        <time dateTime={reply.createdAt} className="text-xs text-slate-500">
          {formatLocalDateTime(reply.createdAt)}
        </time>
      </div>
      <p className="whitespace-pre-wrap pl-10.5 text-sm leading-relaxed text-slate-700">
        {reply.message}
      </p>
    </div>
  );
}

export function ConversationThread({
  ticket,
  viewerRole,
  currentUserId,
}: ConversationThreadProps) {
  // Defensive UI guard in addition to backend enforcement
  const visibleReplies = ticket.replies.filter(
    (r) => viewerRole !== "Customer" || !r.isInternal
  );

  return (
    <div className="space-y-4">
      {/* Initial Ticket Description as the opening message */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-800">
              <User className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                {ticket.customer.name}
              </span>
              <RoleBadge role="Customer" />
              <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                Initial Request
              </span>
            </div>
          </div>
          <time dateTime={ticket.createdAt} className="text-xs text-slate-500">
            {formatLocalDateTime(ticket.createdAt)}
          </time>
        </div>
        <p className="whitespace-pre-wrap pl-10.5 text-sm leading-relaxed text-slate-800">
          {ticket.description}
        </p>
      </div>

      {/* Replies in chronological order */}
      {visibleReplies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-10 text-center">
          <MessageSquare className="mb-2 h-7 w-7 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">No replies yet</p>
          <p className="mt-0.5 text-xs text-slate-400">
            Start the conversation below to update this ticket.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleReplies.map((reply) => (
            <ReplyCard
              key={reply.id}
              reply={reply}
              isSelf={reply.authorId === currentUserId}
            />
          ))}
        </div>
      )}

      {ticket.status === "Closed" && (
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs text-slate-600">
          <Lock className="h-4 w-4 shrink-0 text-slate-500" />
          <span>
            This ticket is <strong>Closed</strong>. Replies, internal notes,
            and status changes are locked.
          </span>
        </div>
      )}
    </div>
  );
}

