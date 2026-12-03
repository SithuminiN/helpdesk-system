import { ok } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mockDb";

export async function GET(req: Request) {
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");
  const active = searchParams.get("active");

  let users = db.users;
  if (role) users = users.filter((u) => u.role === role);
  if (active === "true") users = users.filter((u) => u.active);

  return ok(users);
}

