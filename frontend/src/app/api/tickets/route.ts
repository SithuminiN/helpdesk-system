import { getRequestUser, ok } from "@/lib/apiHelpers";
import { canViewTicket, getDb, toTicketSummary } from "@/lib/mockDb";

export async function GET(req: Request) {
  const user = getRequestUser(req);
  const db = getDb();
  const list = db.tickets
    .filter((t) => canViewTicket(user, t))
    .map((t) => toTicketSummary(db, t));
  return ok(list);
}

