import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { getStore, nextId } from "@/lib/server/store";
import type { ReplyTemplate } from "@/types/helpdesk";

export async function GET(request: Request) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  if (user.role === "Customer") {
    return fail("Only Agents and Admin can access reply templates.", 403);
  }

  const store = getStore();
  return ok(store.replyTemplates);
}

export async function POST(request: Request) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  if (user.role === "Customer") {
    return fail("Only Agents and Admin can create reply templates.", 403);
  }

  let body: { title?: unknown; body?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON payload", 400);
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const templateBody = typeof body.body === "string" ? body.body.trim() : "";

  const errors = [];
  if (!title) {
    errors.push({ field: "title", message: "Template title is required." });
  }
  if (!templateBody) {
    errors.push({ field: "body", message: "Template body is required." });
  }
  if (errors.length > 0) {
    return fail("Validation failed", 400, errors);
  }

  const store = getStore();
  const created: ReplyTemplate = {
    id: nextId("tpl"),
    title,
    body: templateBody,
    createdById: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString(),
  };

  store.replyTemplates.unshift(created);
  return ok(created, 201);
}

