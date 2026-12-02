import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketDetail, getStore, nextId } from "@/lib/server/store";
import type { TicketRating } from "@/types/helpdesk";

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
    return fail("Only the ticket owner (Customer) can submit a rating.", 403);
  }

  if (ticket.status !== "Resolved") {
    return fail("Only Resolved tickets can be rated.", 400);
  }

  const existing = store.ratings.find((r) => r.ticketId === ticket.id);
  if (existing) {
    return fail("You have already rated this ticket.", 409);
  }

  let body: { rating?: unknown; comment?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON payload", 400);
  }

  const ratingNum = Number(body.rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return fail("Validation failed", 400, [
      { field: "rating", message: "Rating must be a whole number from 1 to 5." },
    ]);
  }

  const comment =
    typeof body.comment === "string" && body.comment.trim()
      ? body.comment.trim()
      : null;

  const now = new Date().toISOString();
  const newRating: TicketRating = {
    id: nextId("rat"),
    ticketId: ticket.id,
    rating: ratingNum,
    comment,
    createdAt: now,
  };

  store.ratings.push(newRating);
  ticket.updatedAt = now;

  store.history.push({
    id: nextId("hist"),
    ticketId: ticket.id,
    changedById: user.id,
    changedByName: user.name,
    changedByRole: user.role,
    field: "rating",
    oldValue: null,
    newValue: `${ratingNum} / 5 stars`,
    changedAt: now,
  });

  if (ticket.assignedAgentId) {
    store.notifications.unshift({
      id: nextId("notif"),
      userId: ticket.assignedAgentId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      type: "status",
      message: `${user.name} rated ${ticket.ticketNumber}: ${ratingNum}/5 stars.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(
    {
      rating: newRating,
      ticket: buildTicketDetail(store, ticket, user.role),
    },
    201
  );
}

