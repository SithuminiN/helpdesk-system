import { fail, getRequestUser, ok } from "@/lib/apiHelpers";
import { getDb, toTicketDetail } from "@/lib/mockDb";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = getRequestUser(req);
  const { id } = await context.params;
  const db = getDb();
  const ticket = db.tickets.find((t) => t.id === Number(id));

  if (!ticket) return fail("Ticket not found", 404);
  if (user.role === "CUSTOMER") return fail("Customers cannot assign tickets", 403);
  if (ticket.status === "CLOSED") return fail("Closed tickets cannot be reassigned", 400);

  const body = await req.json();
  const agentId = Number(body.agentId);
  const agent = db.users.find(
    (u) => u.id === agentId && u.role === "AGENT" && u.active
  );
  if (!agent) return fail("Selected agent is invalid or inactive", 400);

  if (user.role === "AGENT") {
    const isTakingUnassigned = ticket.assignedAgentId === null && agentId === user.id;
    const isReassigningOwn = ticket.assignedAgentId === user.id;
    if (!isTakingUnassigned && !isReassigningOwn) {
      return fail("Agents can only take unassigned tickets or reassign own tickets", 403);
    }
  }

  const now = new Date().toISOString();
  const oldAgent = ticket.assignedAgentId
    ? db.users.find((u) => u.id === ticket.assignedAgentId)?.name || null
    : null;

  ticket.assignedAgentId = agent.id;
  ticket.updatedAt = now;

  db.history.push({
    id: ++db.nextId,
    ticketId: ticket.id,
    changedById: user.id,
    changedBy: user,
    field: "assignedAgentId",
    oldValue: oldAgent,
    newValue: agent.name,
    changedAt: now,
  });

  if (agent.id !== user.id) {
    db.notifications.unshift({
      id: ++db.nextId,
      userId: agent.id,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      message: `${user.name} assigned ${ticket.ticketNumber} to you.`,
      isRead: false,
      createdAt: now,
    });
  }

  return ok(toTicketDetail(db, ticket, user));
}

