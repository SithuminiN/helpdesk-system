"use client";

import { useState } from "react";
import { RotateCcw, Star } from "lucide-react";
import { ticketApi } from "@/lib/api";
import type { Person, TicketDetail } from "@/types/ticket";

export function ReopenRatingPanel({
  ticket,
  currentUser,
  onUpdated,
}: {
  ticket: TicketDetail;
  currentUser: Person;
  onUpdated: () => Promise<void>;
}) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner =
    currentUser.role === "CUSTOMER" && ticket.customer.id === currentUser.id;
  const isResolved = ticket.status === "RESOLVED";

  if (!isResolved && !ticket.rating) return null;

  const handleReopen = async () => {
    setError(null);
    setBusy(true);
    try {
      await ticketApi.reopenTicket(ticket.id);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reopen ticket");
    } finally {
      setBusy(false);
    }
  };

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (stars < 1) {
      setError("Please select 1 to 5 stars.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await ticketApi.rateTicket(ticket.id, stars, comment);
      await onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit rating");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {ticket.rating && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs">
          <div className="flex items-center gap-1 font-semibold text-emerald-900">
            Customer Rating:
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 ${
                  n <= ticket.rating!.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            ))}
            <span>({ticket.rating.rating}/5)</span>
          </div>
          {ticket.rating.comment && (
            <p className="mt-1 text-slate-700">&ldquo;{ticket.rating.comment}&rdquo;</p>
          )}
        </div>
      )}

      {isResolved && isOwner && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <h3 className="text-xs font-semibold text-slate-900">
              Issue not solved?
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              You can reopen this resolved ticket.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={handleReopen}
              className="mt-3 inline-flex items-center gap-1.5 rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reopen Ticket
            </button>
          </div>

          {!ticket.rating && (
            <form
              onSubmit={handleRate}
              className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-4"
            >
              <h3 className="text-xs font-semibold text-slate-900">
                Rate Support (1–5)
              </h3>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setStars(n)}
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        n <= stars
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional comment..."
                className="mt-2 w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="mt-2 rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Submit Rating
              </button>
            </form>
          )}
        </div>
      )}

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

