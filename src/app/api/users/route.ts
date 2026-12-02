import { ok } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

export async function GET(request: Request) {
  const store = getStore();
  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role");
  const activeParam = searchParams.get("active");

  let users = store.users;

  if (role) {
    users = users.filter((u) => u.role === role);
  }
  if (activeParam === "true") {
    users = users.filter((u) => u.active);
  } else if (activeParam === "false") {
    users = users.filter((u) => !u.active);
  }

  return ok(users);
}

