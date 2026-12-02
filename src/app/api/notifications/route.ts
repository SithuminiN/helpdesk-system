import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

export async function GET(request: Request) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  const store = getStore();
  const items = store.notifications
    .filter((n) => n.userId === user.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return ok(items);
}

