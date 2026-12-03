import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mockDb";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  const { id } = await context.params;
  const db = getDb();
  const ticket = db.tickets.find((t) => t.id === Number(id));

  if (!ticket) return fail("Ticket not found", 404);
  if (ticket.status === "CLOSED") return fail("Closed tickets cannot be edited", 400);

  const body = await req.json();
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const isInternal = Boolean(body.isInternal);

  if (!message) return fail("Reply message is required", 400);
  if (user.role === "CUSTOMER" && isInternal) {
    return fail("Customers cannot post internal notes", 403);
  }
  if (user.role === "CUSTOMER" && ticket.customerId !== user.id) {
    return fail("Forbidden", 403);
  }
  if (user.role === "AGENT" && ticket.assignedAgentId !== user.id) {
    return fail("Take this ticket from the queue before replying", 403);
  }

  const now = new Date().toISOString();
  const reply = {
    id: ++db.nextId,
    ticketId: ticket.id,
    authorId: user.id,
    author: user,
    message,
    isInternal,
    createdAt: now,
  };
  db.replies.push(reply);
  ticket.updatedAt = now;

  // Customer reply on WAITING_FOR_CUSTOMER moves ticket back to IN_PROGRESS
  if (user.role === "CUSTOMER" && ticket.status === "WAITING_FOR_CUSTOMER") {
    ticket.status = "IN_PROGRESS";
    db.history.push({
      id: ++db.nextId,
      ticketId: ticket.id,
      changedById: user.id,
      changedBy: user,
      field: "status",
      oldValue: "WAITING_FOR_CUSTOMER",
      newValue: "IN_PROGRESS",
      changedAt: now,
    });
  }

  if (!isInternal) {
    const targetUserId =
      user.role === "CUSTOMER" ? ticket.assignedAgentId : ticket.customerId;
    if (targetUserId) {
      db.notifications.unshift({
        id: ++db.nextId,
        userId: targetUserId,
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        message: `${user.name} replied on ${ticket.ticketNumber}.`,
        isRead: false,
        createdAt: now,
      });
    }
  }

  return ok(reply, 201);
}

