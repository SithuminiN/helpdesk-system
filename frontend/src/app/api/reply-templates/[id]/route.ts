import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb } from "@/lib/mockDb";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  if (user.role === "CUSTOMER") return fail("Staff only", 403);

  const { id } = await context.params;
  const db = getDb();
  const index = db.templates.findIndex((t) => t.id === Number(id));
  if (index === -1) return fail("Template not found", 404);

  db.templates.splice(index, 1);
  return ok({ id: Number(id) });
}

