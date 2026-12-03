import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { canViewTicket, getDb, toTicketDetail } from "@/lib/mockDb";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  const { id } = await context.params;
  const db = getDb();
  const ticket = db.tickets.find((t) => t.id === Number(id));

  if (!ticket) return fail("Ticket not found", 404);
  if (!canViewTicket(user, ticket)) return fail("Forbidden", 403);

  return ok(toTicketDetail(db, ticket, user));
}

