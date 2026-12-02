"use client";

import { ArrowRight, Clock, History, RotateCcw, Star, UserCheck } from "lucide-react";
import { RoleBadge } from "@/components/frontend3/StatusBadge";
import { formatLocalDateTime } from "@/lib/formatDate";
import type { TicketHistoryEntry } from "@/types/helpdesk";

function getFieldIcon(field: TicketHistoryEntry["field"]) {
  switch (field) {
    case "assignment":
      return <UserCheck className="h-3.5 w-3.5 text-indigo-600" />;
    case "reopen":
      return <RotateCcw className="h-3.5 w-3.5 text-amber-600" />;
    case "rating":
      return <Star className="h-3.5 w-3.5 text-amber-500" />;
    default:
      return <Clock className="h-3.5 w-3.5 text-sky-600" />;
  }
}

function getFieldLabel(field: TicketHistoryEntry["field"]): string {
  switch (field) {
    case "status":
      return "changed status";
    case "priority":
      return "changed priority";
    case "assignment":
      return "updated assignment";
    case "reopen":
      return "reopened ticket";
    case "rating":
      return "submitted rating";
  }
}

export function TicketHistoryTimeline({
  history,
}: {
  history: TicketHistoryEntry[];
}) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-10 text-center">
        <History className="mb-2 h-7 w-7 text-slate-300" />
        <p className="text-sm font-medium text-slate-600">No history yet</p>
        <p className="mt-0.5 text-xs text-slate-400">
          Status, priority, and assignment changes will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <ol className="relative ml-3 space-y-5 border-l border-slate-200">
        {history.map((item) => (
          <li key={item.id} className="ml-5">
            <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white shadow-2xs">
              {getFieldIcon(item.field)}
            </span>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-900">
                  {item.changedByName}
                </span>
                <RoleBadge role={item.changedByRole} />
                <span className="text-slate-600">
                  {getFieldLabel(item.field)}
                </span>
              </div>
              <time
                dateTime={item.changedAt}
                className="text-[11px] text-slate-400"
              >
                {formatLocalDateTime(item.changedAt)}
              </time>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
              {item.oldValue && (
                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600 line-through">
                  {item.oldValue}
                </span>
              )}
              {item.oldValue && item.newValue && (
                <ArrowRight className="h-3 w-3 text-slate-400" />
              )}
              {item.newValue && (
                <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                  {item.newValue}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

