import { canViewTicket, fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketSummary, getStore } from "@/lib/server/store";

export async function GET(request: Request) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  const store = getStore();
  const visibleTickets = store.tickets
    .filter((ticket) => canViewTicket(user, ticket))
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .map((ticket) => buildTicketSummary(store, ticket, user.role));

  return ok(visibleTickets);
}

