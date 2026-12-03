import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mockDb";

export async function GET(req: Request) {
  const user = getRequestUser(req);
  if (user.role === "CUSTOMER") return fail("Staff only", 403);
  return ok(getDb().templates);
}

export async function POST(req: Request) {
  const user = getRequestUser(req);
  if (user.role === "CUSTOMER") return fail("Staff only", 403);

  const body = await req.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (!title || !text) return fail("Title and body are required", 400);

  const db = getDb();
  const created = {
    id: ++db.nextId,
    title,
    body: text,
    createdById: user.id,
    createdBy: user,
  };
  db.templates.unshift(created);
  return ok(created, 201);
}

