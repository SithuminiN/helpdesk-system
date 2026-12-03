import { getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mockDb";

export async function GET(req: Request) {
  const user = getRequestUser(req);
  const items = getDb()
    .notifications.filter((n) => n.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return ok(items);
}

