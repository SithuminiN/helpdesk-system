import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

export async function PATCH(request: Request) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  const store = getStore();
  const updated = store.notifications
    .filter((n) => n.userId === user.id)
    .map((n) => {
      n.isRead = true;
      return n;
    });

  return ok(updated);
}

