import type { TicketHistory } from "@/types/ticket";

export function HistoryTimeline({ history }: { history?: TicketHistory[] }) {
  if (!history || history.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-400">
        No history records yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      {history.map((item) => (
        <li
          key={item.id}
          className="border-l-2 border-indigo-200 pl-3 text-xs text-slate-700"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{item.changedBy?.name || "System"}</strong> changed{" "}
              <span className="font-medium">{item.field}</span>:{" "}
              <span className="text-slate-500">{item.oldValue || "None"}</span>{" "}
              &rarr;{" "}
              <strong className="text-indigo-700">{item.newValue}</strong>
            </span>
            <span className="text-[11px] text-slate-400">
              {new Date(item.changedAt).toLocaleString()}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

