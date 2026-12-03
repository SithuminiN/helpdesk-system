import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mockDb";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  const { id } = await context.params;
  const item = getDb().notifications.find((n) => n.id === Number(id));

  if (!item) return fail("Notification not found", 404);
  if (item.userId !== user.id) return fail("Forbidden", 403);

  item.isRead = true;
  return ok(item);
}

