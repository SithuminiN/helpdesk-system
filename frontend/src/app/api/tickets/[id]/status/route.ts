import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb, toTicketDetail } from "@/lib/mockDb";
import type { TicketStatus } from "@/types/ticket";

const ALLOWED: TicketStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  const { id } = await context.params;
  const db = getDb();
  const ticket = db.tickets.find((t) => t.id === Number(id));

  if (!ticket) return fail("Ticket not found", 404);
  if (user.role === "CUSTOMER") return fail("Customers cannot change status", 403);
  if (user.role === "AGENT" && ticket.assignedAgentId !== user.id) {
    return fail("You can only change status of your assigned tickets", 403);
  }
  if (ticket.status === "CLOSED") return fail("Closed tickets cannot be edited", 400);

  const body = await req.json();
  const nextStatus = body.status as TicketStatus;
  if (!ALLOWED.includes(nextStatus)) return fail("Invalid status", 400);

  if (nextStatus !== ticket.status) {
    const now = new Date().toISOString();
    const oldStatus = ticket.status;
    ticket.status = nextStatus;
    ticket.updatedAt = now;

    db.history.push({
      id: ++db.nextId,
      ticketId: ticket.id,
      changedById: user.id,
      changedBy: user,
      field: "status",
      oldValue: oldStatus,
      newValue: nextStatus,
      changedAt: now,
    });

    db.notifications.unshift({
      id: ++db.nextId,
      userId: ticket.customerId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      message: `${ticket.ticketNumber} status changed to ${nextStatus}.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(toTicketDetail(db, ticket, user));
}

