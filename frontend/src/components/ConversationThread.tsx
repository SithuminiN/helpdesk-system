import { EyeOff } from "lucide-react";
import { RoleBadge } from "@/components/StatusBadge";
import type { Role, TicketDetail } from "@/types/ticket";

function formatTime(iso: string) {
  return new Date(iso).toLocaleString();
}

export function ConversationThread({
  ticket,
  viewerRole,
}: {
  ticket: TicketDetail;
  viewerRole: Role;
}) {
  const replies = ticket.replies.filter(
    (r) => viewerRole !== "CUSTOMER" || !r.isInternal
  );

  return (
    <div className="space-y-3">
      {/* Initial ticket description */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <strong className="text-slate-900">{ticket.customer.name}</strong>
            <RoleBadge role="CUSTOMER" />
          </div>
          <span className="text-slate-500">{formatTime(ticket.createdAt)}</span>
        </div>
        <p className="whitespace-pre-wrap text-sm text-slate-800">
          {ticket.description}
        </p>
      </div>

      {/* Replies */}
      {replies.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-400">
          No replies yet.
        </p>
      ) : (
        replies.map((reply) => (
          <div
            key={reply.id}
            className={`rounded-lg border p-4 ${
              reply.isInternal
                ? "border-dashed border-amber-300 bg-amber-50"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <strong className="text-slate-900">{reply.author.name}</strong>
                <RoleBadge role={reply.author.role} />
                {reply.isInternal && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-200 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    <EyeOff className="h-3 w-3" />
                    Internal Note
                  </span>
                )}
              </div>
              <span className="text-slate-500">{formatTime(reply.createdAt)}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm text-slate-800">
              {reply.message}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

