import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketDetail, getStore, nextId } from "@/lib/server/store";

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

  if (user.role !== "Customer" || ticket.customerId !== user.id) {
    return fail("Only the ticket owner (Customer) can reopen this ticket.", 403);
  }

  if (ticket.status !== "Resolved") {
    return fail("Only Resolved tickets can be reopened.", 400);
  }

  let reason = "";
  try {
    const body = (await request.json()) as { reason?: unknown };
    if (typeof body?.reason === "string") {
      reason = body.reason.trim();
    }
  } catch {
    // Optional body
  }

  const now = new Date().toISOString();
  const oldStatus = ticket.status;
  ticket.status = "Open";
  ticket.resolvedAt = null;
  ticket.updatedAt = now;

  store.history.push({
    id: nextId("hist"),
    ticketId: ticket.id,
    changedById: user.id,
    changedByName: user.name,
    changedByRole: user.role,
    field: "reopen",
    oldValue: oldStatus,
    newValue: "Open",
    changedAt: now,
  });

  if (reason) {
    store.replies.push({
      id: nextId("rep"),
      ticketId: ticket.id,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      message: `Reopened ticket: ${reason}`,
      isInternal: false,
      createdAt: now,
    });
  }

  if (ticket.assignedAgentId) {
    store.notifications.unshift({
      id: nextId("notif"),
      userId: ticket.assignedAgentId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      type: "status",
      message: `${user.name} reopened ${ticket.ticketNumber}.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(buildTicketDetail(store, ticket, user.role));
}

