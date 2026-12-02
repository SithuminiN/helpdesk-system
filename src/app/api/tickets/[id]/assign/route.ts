import { fail, ok, resolveCurrentUser } from "@/lib/server/auth";
import { buildTicketDetail, getStore, nextId } from "@/lib/server/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = resolveCurrentUser(request);
  if (!user) return fail("Unauthorized", 401);

  const { id } = await context.params;
  const store = getStore();
  const ticket = store.tickets.find(
    (t) => t.id === id || t.ticketNumber === id
  );

  if (!ticket) {
    return fail("Ticket not found", 404);
  }

  if (user.role === "Customer") {
    return fail("Customers cannot assign or reassign tickets.", 403);
  }

  if (ticket.status === "Closed") {
    return fail("Closed tickets cannot be reassigned.", 400);
  }

  let body: { agentId?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON payload", 400);
  }

  const targetAgentId =
    body.agentId === null || body.agentId === ""
      ? null
      : typeof body.agentId === "string"
        ? body.agentId
        : undefined;

  if (targetAgentId === undefined) {
    return fail("Invalid agentId", 400, [
      { field: "agentId", message: "Please select an agent." },
    ]);
  }

  if (user.role === "Agent") {
    const isTakingUnassigned =
      ticket.assignedAgentId === null && targetAgentId === user.id;
    const isReassigningOwn = ticket.assignedAgentId === user.id;
    if (!isTakingUnassigned && !isReassigningOwn) {
      return fail(
        "Agents can only take unassigned tickets or reassign tickets currently assigned to them.",
        403
      );
    }
  }

  let newAgent = null;
  if (targetAgentId !== null) {
    newAgent = store.users.find((u) => u.id === targetAgentId) || null;
    if (!newAgent || newAgent.role !== "Agent" || !newAgent.active) {
      return fail("Only active Agents can be assigned to a ticket.", 400, [
        { field: "agentId", message: "Selected agent is invalid or inactive." },
      ]);
    }
  }

  const oldAgent = ticket.assignedAgentId
    ? store.users.find((u) => u.id === ticket.assignedAgentId) || null
    : null;

  if ((oldAgent?.id || null) === (newAgent?.id || null)) {
    return ok(buildTicketDetail(store, ticket, user.role));
  }

  const now = new Date().toISOString();
  ticket.assignedAgentId = newAgent ? newAgent.id : null;
  ticket.updatedAt = now;

  // Automatically move from Open -> In Progress when assigned if desired, or keep status & record assignment history
  store.history.push({
    id: nextId("hist"),
    ticketId: ticket.id,
    changedById: user.id,
    changedByName: user.name,
    changedByRole: user.role,
    field: "assignment",
    oldValue: oldAgent ? oldAgent.name : "Unassigned",
    newValue: newAgent ? newAgent.name : "Unassigned",
    changedAt: now,
  });

  if (newAgent && newAgent.id !== user.id) {
    store.notifications.unshift({
      id: nextId("notif"),
      userId: newAgent.id,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      type: "assignment",
      message: `${user.name} assigned ${ticket.ticketNumber} to you.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(buildTicketDetail(store, ticket, user.role));
}

