"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, RotateCcw, Star } from "lucide-react";
import { ApiClientError } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import { formatLocalDateTime } from "@/lib/formatDate";
import type { Role, TicketDetail } from "@/types/helpdesk";

interface ReopenAndRatingPanelProps {
  ticket: TicketDetail;
  currentRole: Role;
  currentUserId: string;
  onTicketUpdated: (updated: TicketDetail) => void;
}

export function ReopenAndRatingPanel({
  ticket,
  currentRole,
  currentUserId,
  onTicketUpdated,
}: ReopenAndRatingPanelProps) {
  const [reopenReason, setReopenReason] = useState("");
  const [reopening, setReopening] = useState(false);
  const [reopenError, setReopenError] = useState<string | null>(null);

  const [selectedStars, setSelectedStars] = useState<number>(0);
  const [hoveredStars, setHoveredStars] = useState<number>(0);
  const [ratingComment, setRatingComment] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [ratingSuccess, setRatingSuccess] = useState<string | null>(null);

  const isTicketOwner =
    currentRole === "Customer" && ticket.customerId === currentUserId;
  const isResolved = ticket.status === "Resolved";

  // Show existing rating for Closed or Resolved tickets
  if (!isResolved && !ticket.rating) {
    return null;
  }

  const handleReopen = async () => {
    setReopenError(null);
    setReopening(true);
    try {
      const updated = await frontend3Api.reopenTicket(
        ticket.id,
        reopenReason
      );
      setReopenReason("");
      onTicketUpdated(updated);
    } catch (err) {
      setReopenError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to reopen ticket."
      );
    } finally {
      setReopening(false);
    }
  };

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault();
    setRatingError(null);
    setRatingSuccess(null);

    if (selectedStars < 1 || selectedStars > 5) {
      setRatingError("Please select a star rating from 1 to 5.");
      return;
    }

    setSubmittingRating(true);
    try {
      const result = await frontend3Api.submitRating(ticket.id, {
        rating: selectedStars,
        comment: ratingComment.trim() || undefined,
      });
      onTicketUpdated(result.ticket);
      setRatingSuccess("Thank you for rating our support!");
    } catch (err) {
      setRatingError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to submit rating."
      );
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Existing rating display */}
      {ticket.rating && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Customer Rating
            </h3>
            <span className="text-[11px] text-emerald-700">
              {formatLocalDateTime(ticket.rating.createdAt)}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${
                  star <= ticket.rating!.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            ))}
            <span className="ml-2 text-xs font-semibold text-slate-800">
              {ticket.rating.rating} / 5
            </span>
          </div>
          {ticket.rating.comment && (
            <p className="mt-2 text-xs italic text-slate-700">
              &ldquo;{ticket.rating.comment}&rdquo;
            </p>
          )}
        </div>
      )}

      {/* Customer actions on Resolved tickets (E4) */}
      {isResolved && isTicketOwner && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Reopen Card (TKT-8) */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <RotateCcw className="h-4 w-4 text-amber-600" />
              Issue Not Fixed? Reopen Ticket
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              If your issue persists, you can reopen this resolved ticket so an
              agent can assist further.
            </p>

            <textarea
              rows={2}
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Optional reason for reopening..."
              className="mt-3 w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-amber-500"
            />

            {reopenError && (
              <p className="mt-2 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5" />
                {reopenError}
              </p>
            )}

            <button
              type="button"
              disabled={reopening}
              onClick={handleReopen}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {reopening ? "Reopening..." : "Reopen Ticket"}
            </button>
          </div>

          {/* Rating Card (TKT-9) */}
          {!ticket.rating && (
            <form
              onSubmit={handleRate}
              className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4"
            >
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Star className="h-4 w-4 text-amber-500" />
                Rate This Resolution
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                How satisfied are you with the support you received?
              </p>

              <div className="mt-3 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoveredStars || selectedStars);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoveredStars(star)}
                      onMouseLeave={() => setHoveredStars(0)}
                      onClick={() => {
                        setSelectedStars(star);
                        setRatingError(null);
                      }}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="rounded p-0.5 transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          active
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  );
                })}
                {selectedStars > 0 && (
                  <span className="ml-2 text-xs font-semibold text-slate-700">
                    {selectedStars} / 5
                  </span>
                )}
              </div>

              <textarea
                rows={2}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Optional feedback comment..."
                className="mt-3 w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
              />

              {ratingError && (
                <p className="mt-2 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {ratingError}
                </p>
              )}

              {ratingSuccess && (
                <p className="mt-2 flex items-center gap-1 text-xs text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {ratingSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingRating}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Star className="h-3.5 w-3.5" />
                {submittingRating ? "Submitting..." : "Submit Rating"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Staff view when Resolved & unrated */}
      {isResolved && currentRole !== "Customer" && !ticket.rating && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          This ticket is <strong>Resolved</strong>. The customer can reopen it
          or submit a 1–5 star rating.
        </div>
      )}
    </div>
  );
}

