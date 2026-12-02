// SLA uses calendar hours (nights, weekends and holidays are included).
export function calculateDueAt(createdAt: Date, resolutionHours: number | null): Date | null {
  if (!resolutionHours || resolutionHours <= 0) return null;
  return new Date(createdAt.getTime() + resolutionHours * 60 * 60 * 1000);
}

// Not stored in the database, so it can never be out of date.
export function isOverdue(
  ticket: { status: string; dueAt?: Date | null },
  now = new Date(),
): boolean {
  if (!ticket.dueAt || ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') return false;
  return ticket.dueAt.getTime() < now.getTime();
}

export const withOverdue = <T extends { status: string; dueAt?: Date | null }>(ticket: T) => ({
  ...ticket,
  isOverdue: isOverdue(ticket),
});
