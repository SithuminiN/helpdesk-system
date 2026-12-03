import { STATUS_LABELS, type Role, type TicketStatus } from "@/types/ticket";

const STATUS_COLORS: Record<TicketStatus, string> = {
  OPEN: "bg-sky-50 text-sky-700 border-sky-200",
  IN_PROGRESS: "bg-indigo-50 text-indigo-700 border-indigo-200",
  WAITING_FOR_CUSTOMER: "bg-amber-50 text-amber-800 border-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 border-slate-300",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const ROLE_COLORS: Record<Role, string> = {
  CUSTOMER: "bg-teal-50 text-teal-700",
  AGENT: "bg-violet-50 text-violet-700",
  ADMIN: "bg-rose-50 text-rose-700",
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${ROLE_COLORS[role]}`}>
      {role}
    </span>
  );
}

