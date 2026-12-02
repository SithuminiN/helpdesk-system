import type { PriorityName, Role, TicketStatus } from "@/types/helpdesk";

const STATUS_STYLES: Record<TicketStatus, string> = {
  Open: "bg-sky-50 text-sky-700 border-sky-200",
  "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Waiting for Customer": "bg-amber-50 text-amber-800 border-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Closed: "bg-slate-100 text-slate-600 border-slate-300",
};

const STATUS_DOTS: Record<TicketStatus, string> = {
  Open: "bg-sky-500",
  "In Progress": "bg-indigo-500",
  "Waiting for Customer": "bg-amber-500",
  Resolved: "bg-emerald-500",
  Closed: "bg-slate-500",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status]}`} />
      {status}
    </span>
  );
}

const PRIORITY_STYLES: Record<PriorityName, string> = {
  Low: "bg-slate-50 text-slate-600 border-slate-200",
  Medium: "bg-blue-50 text-blue-700 border-blue-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Urgent: "bg-rose-50 text-rose-700 border-rose-200",
};

export function PriorityBadge({ priority }: { priority: PriorityName }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLES[priority]}`}
    >
      {priority}
    </span>
  );
}

const ROLE_STYLES: Record<Role, string> = {
  Customer: "bg-teal-50 text-teal-700 border-teal-200",
  Agent: "bg-violet-50 text-violet-700 border-violet-200",
  Admin: "bg-rose-50 text-rose-700 border-rose-200",
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium border ${ROLE_STYLES[role]}`}
    >
      {role}
    </span>
  );
}

