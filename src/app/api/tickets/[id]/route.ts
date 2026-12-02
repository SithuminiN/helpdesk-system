import { canViewTicket, fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketDetail, getStore } from "@/lib/server/store";

export async function GET(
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

  if (!canViewTicket(user, ticket)) {
    return fail("You are not allowed to view this ticket", 403);
  }

  return ok(buildTicketDetail(store, ticket, user.role));
}

