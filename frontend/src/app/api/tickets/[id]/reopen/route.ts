import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb, toTicketDetail } from "@/lib/mockDb";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  const { id } = await context.params;
  const db = getDb();
  const ticket = db.tickets.find((t) => t.id === Number(id));

  if (!ticket) return fail("Ticket not found", 404);
  if (user.role !== "CUSTOMER" || ticket.customerId !== user.id) {
    return fail("Only the ticket owner can reopen this ticket", 403);
  }
  if (ticket.status !== "RESOLVED") {
    return fail("Only Resolved tickets can be reopened", 400);
  }

  const now = new Date().toISOString();
  ticket.status = "OPEN";
  ticket.updatedAt = now;

  db.history.push({
    id: ++db.nextId,
    ticketId: ticket.id,
    changedById: user.id,
    changedBy: user,
    field: "status",
    oldValue: "RESOLVED",
    newValue: "OPEN",
    changedAt: now,
  });

  if (ticket.assignedAgentId) {
    db.notifications.unshift({
      id: ++db.nextId,
      userId: ticket.assignedAgentId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      message: `${user.name} reopened ${ticket.ticketNumber}.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(toTicketDetail(db, ticket, user));
}

