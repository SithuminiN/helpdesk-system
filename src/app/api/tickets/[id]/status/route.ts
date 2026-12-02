import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketDetail, getStore, nextId } from "@/lib/server/store";
import type { TicketStatus } from "@/types/helpdesk";

const ALLOWED_STATUSES: TicketStatus[] = [
  "Open",
  "In Progress",
  "Waiting for Customer",
  "Resolved",
  "Closed",
];

export async function PATCH(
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

  if (user.role === "Customer") {
    return fail(
      "Only Agents and Admin can change ticket status. Customers can reopen a Resolved ticket.",
      403
    );
  }

  if (user.role === "Agent" && ticket.assignedAgentId !== user.id) {
    return fail(
      "Agents can only change the status of tickets assigned to them.",
      403
    );
  }

  if (ticket.status === "Closed") {
    return fail("Closed tickets cannot be edited.", 400);
  }

  let body: { status?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON payload", 400);
  }

  const nextStatus = body.status as TicketStatus;
  if (!ALLOWED_STATUSES.includes(nextStatus)) {
    return fail("Invalid ticket status", 400, [
      { field: "status", message: "Please select a valid ticket status." },
    ]);
  }

  if (nextStatus === ticket.status) {
    return ok(buildTicketDetail(store, ticket, user.role));
  }

  const now = new Date().toISOString();
  const oldStatus = ticket.status;
  ticket.status = nextStatus;
  ticket.updatedAt = now;

  if (nextStatus === "Resolved") {
    ticket.resolvedAt = now;
  } else if (nextStatus === "Closed") {
    ticket.closedAt = now;
    if (!ticket.resolvedAt) ticket.resolvedAt = now;
  } else {
    ticket.resolvedAt = null;
    ticket.closedAt = null;
  }

  store.history.push({
    id: nextId("hist"),
    ticketId: ticket.id,
    changedById: user.id,
    changedByName: user.name,
    changedByRole: user.role,
    field: "status",
    oldValue: oldStatus,
    newValue: nextStatus,
    changedAt: now,
  });

  // Notify customer of status change (NOT-3)
  store.notifications.unshift({
    id: nextId("notif"),
    userId: ticket.customerId,
    ticketId: ticket.id,
    ticketNumber: ticket.ticketNumber,
    type: "status",
    message: `Your ticket ${ticket.ticketNumber} status changed from ${oldStatus} to ${nextStatus} by ${user.name}.`,
    isRead: false,
    createdAt: now,
  });

  // Also notify assigned agent if Admin changed status
  if (
    user.role === "Admin" &&
    ticket.assignedAgentId &&
    ticket.assignedAgentId !== user.id
  ) {
    store.notifications.unshift({
      id: nextId("notif"),
      userId: ticket.assignedAgentId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      type: "status",
      message: `${user.name} changed ${ticket.ticketNumber} status to ${nextStatus}.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(buildTicketDetail(store, ticket, user.role));
}

