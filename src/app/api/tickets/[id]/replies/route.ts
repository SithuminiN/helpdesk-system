import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketDetail, getStore, nextId } from "@/lib/server/store";
import type { TicketReply } from "@/types/helpdesk";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  const { id } = await context.params;
  const store = getStore();
  const ticket = store.tickets.find(
    (t) => t.id === id || t.ticketNumber === id
  );

  if (!ticket) {
    return fail("Ticket not found", 404);
  }

  if (ticket.status === "Closed") {
    return fail("Closed tickets cannot be edited or replied to.", 400);
  }

  let body: { message?: unknown; isInternal?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON payload", 400);
  }

  const message =
    typeof body.message === "string" ? body.message.trim() : "";
  const isInternal = Boolean(body.isInternal);

  if (!message) {
    return fail("Validation failed", 400, [
      { field: "message", message: "Reply message is required." },
    ]);
  }

  if (user.role === "Customer") {
    if (ticket.customerId !== user.id) {
      return fail("Customers can only reply to their own tickets.", 403);
    }
    if (isInternal) {
      return fail("Customers cannot post internal notes.", 403);
    }
  } else if (user.role === "Agent") {
    if (ticket.assignedAgentId !== user.id) {
      return fail(
        "Agents can only reply to tickets assigned to them. Take the ticket from the queue first.",
        403
      );
    }
  }

  const now = new Date().toISOString();
  const newReply: TicketReply = {
    id: nextId("rep"),
    ticketId: ticket.id,
    authorId: user.id,
    authorName: user.name,
    authorRole: user.role,
    message,
    isInternal,
    createdAt: now,
  };

  store.replies.push(newReply);
  ticket.updatedAt = now;

  // Section 5.3 / 13: Customer reply on a "Waiting for Customer" ticket sets status back to "In Progress"
  if (
    user.role === "Customer" &&
    ticket.status === "Waiting for Customer"
  ) {
    const oldStatus = ticket.status;
    ticket.status = "In Progress";
    store.history.push({
      id: nextId("hist"),
      ticketId: ticket.id,
      changedById: user.id,
      changedByName: user.name,
      changedByRole: user.role,
      field: "status",
      oldValue: oldStatus,
      newValue: "In Progress",
      changedAt: now,
    });
  }

  // Create notifications (NOT-2)
  if (!isInternal) {
    if (user.role === "Customer" && ticket.assignedAgentId) {
      store.notifications.unshift({
        id: nextId("notif"),
        userId: ticket.assignedAgentId,
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        type: "reply",
        message: `${user.name} replied on ${ticket.ticketNumber}.`,
        isRead: false,
        createdAt: now,
      });
    } else if (user.role !== "Customer") {
      store.notifications.unshift({
        id: nextId("notif"),
        userId: ticket.customerId,
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        type: "reply",
        message: `${user.name} replied to your ticket ${ticket.ticketNumber}.`,
        isRead: false,
        createdAt: now,
      });
    }
  }

  return ok(
    {
      reply: newReply,
      ticket: buildTicketDetail(store, ticket, user.role),
    },
    201
  );
}

