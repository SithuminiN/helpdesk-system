"use client";

import { useEffect, useState } from "react";
import { EyeOff, Send } from "lucide-react";
import { ticketApi } from "@/lib/api";
import type { Person, ReplyTemplate, TicketDetail } from "@/types/ticket";

export function ReplyBox({
  ticket,
  currentUser,
  onUpdated,
}: {
  ticket: TicketDetail;
  currentUser: Person;
  onUpdated: () => Promise<void>;
}) {
  const [message, setMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [templates, setTemplates] = useState<ReplyTemplate[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStaff = currentUser.role === "AGENT" || currentUser.role === "ADMIN";
  const isClosed = ticket.status === "CLOSED";
  const blockedAgent =
    currentUser.role === "AGENT" && ticket.assignedAgent?.id !== currentUser.id;

  useEffect(() => {
    if (!isStaff) {
      setIsInternal(false);
      setTemplates([]);
      return;
    }
    ticketApi.getTemplates().then(setTemplates).catch(() => setTemplates([]));
  }, [isStaff]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!message.trim()) {
      setError("Please enter a reply message.");
      return;
    }

    setSending(true);
    try {
      await ticketApi.addReply(ticket.id, message.trim(), isStaff && isInternal);
      setMessage("");
      setIsInternal(false);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  if (isClosed) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
        Closed tickets cannot be replied to.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-lg border p-4 ${
        isInternal ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900">
          {isInternal ? "Add Internal Note (Staff Only)" : "Write a Reply"}
        </span>

        {isStaff && templates.length > 0 && (
          <select
            aria-label="Use reply template"
            defaultValue=""
            onChange={(e) => {
              const tpl = templates.find((t) => t.id === Number(e.target.value));
              if (tpl) {
                setMessage((prev) => (prev.trim() ? `${prev}\n\n${tpl.body}` : tpl.body));
                e.target.value = "";
              }
            }}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
          >
            <option value="">Use Saved Template...</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {currentUser.role === "CUSTOMER" &&
        ticket.status === "WAITING_FOR_CUSTOMER" && (
          <p className="mb-2 rounded bg-sky-50 px-3 py-1.5 text-xs text-sky-800">
            Sending a reply will move this ticket back to In Progress.
          </p>
        )}

      {blockedAgent && (
        <p className="mb-2 rounded bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
          Take this ticket from the queue first to send a reply.
        </p>
      )}

      <textarea
        rows={3}
        value={message}
        disabled={blockedAgent || sending}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={isInternal ? "Internal note..." : "Type your reply..."}
        className="w-full rounded border border-slate-300 bg-white p-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 disabled:bg-slate-100"
      />

      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {isStaff ? (
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
            />
            <EyeOff className="h-3.5 w-3.5 text-amber-600" />
            Internal Note (hidden from customer)
          </label>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={blockedAgent || sending}
          className="inline-flex items-center gap-1.5 rounded bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {sending ? "Sending..." : isInternal ? "Add Note" : "Send Reply"}
        </button>
      </div>
    </form>
  );
}

