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
  if (user.role !== "CUSTOMER" || ticket.customerId !== user.id) {
    return fail("Only the ticket owner can rate this ticket", 403);
  }
  if (ticket.status !== "RESOLVED") {
    return fail("Only Resolved tickets can be rated", 400);
  }
  if (db.ratings[ticket.id]) {
    return fail("You already rated this ticket", 409);
  }

  const body = await req.json();
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail("Rating must be between 1 and 5", 400);
  }

  const saved = {
    rating,
    comment: typeof body.comment === "string" && body.comment.trim() ? body.comment.trim() : null,
    createdAt: new Date().toISOString(),
  };
  db.ratings[ticket.id] = saved;

  return ok(saved, 201);
}

