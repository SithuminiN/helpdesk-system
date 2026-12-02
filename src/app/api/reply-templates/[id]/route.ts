import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { getStore } from "@/lib/server/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  if (user.role === "Customer") {
    return fail("Only Agents and Admin can edit reply templates.", 403);
  }

  const { id } = await context.params;
  const store = getStore();
  const template = store.replyTemplates.find((t) => t.id === id);

  if (!template) {
    return fail("Reply template not found", 404);
  }

  let body: { title?: unknown; body?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON payload", 400);
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const templateBody = typeof body.body === "string" ? body.body.trim() : "";

  if (!title || !templateBody) {
    return fail("Title and body are required.", 400);
  }

  template.title = title;
  template.body = templateBody;

  return ok(template);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  if (user.role === "Customer") {
    return fail("Only Agents and Admin can delete reply templates.", 403);
  }

  const { id } = await context.params;
  const store = getStore();
  const idx = store.replyTemplates.findIndex((t) => t.id === id);

  if (idx === -1) {
    return fail("Reply template not found", 404);
  }

  store.replyTemplates.splice(idx, 1);
  return ok({ id });
}

