import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  const { id } = await context.params;
  const store = getStore();
  const notification = store.notifications.find((n) => n.id === id);

  if (!notification) {
    return fail("Notification not found", 404);
  }

  if (notification.userId !== user.id) {
    return fail("You cannot modify another user's notification.", 403);
  }

  notification.isRead = true;
  return ok(notification);
}

