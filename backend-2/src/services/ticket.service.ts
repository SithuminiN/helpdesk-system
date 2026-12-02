// Shared by the web API and the mobile API. Business rules live here only.
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { HttpError, FieldError } from '../utils/httpError';
import { mimeFromName } from '../utils/fileType';
import { calculateDueAt, withOverdue } from '../utils/sla';
import type { parseCreateTicket, parseReply, parseRating, Status, TicketFilters } from '../utils/ticketValidation';

export type AuthUser = { id: number; role: 'CUSTOMER' | 'AGENT' | 'ADMIN' };

// Never include whole User rows: they contain passwordHash.
const person = { select: { id: true, name: true, role: true } } as const;

const summary = {
  category: { select: { id: true, name: true } },
  priority: { select: { id: true, name: true } },
  customer: person,
  assignedAgent: person,
} as const;

function visibilityFilter(user: AuthUser): Prisma.TicketWhereInput {
  switch (user.role) {
    case 'ADMIN':
      return {};
    case 'AGENT':
      return { OR: [{ assignedAgentId: user.id }, { assignedAgentId: null }] };
    case 'CUSTOMER':
      return { customerId: user.id };
    default:
      throw new HttpError(403, 'You are not allowed to view tickets');
  }
}

export async function createTicket(
  input: ReturnType<typeof parseCreateTicket>,
  user: AuthUser,
) {
  const [category, priority] = await Promise.all([
    prisma.category.findFirst({ where: { id: input.categoryId, active: true } }),
    prisma.priority.findUnique({ where: { id: input.priorityId } }),
  ]);
  const errors: FieldError[] = [];
  if (!category)
    errors.push({ field: 'categoryId', message: 'Category does not exist or is inactive' });
  if (!priority)
    errors.push({ field: 'priorityId', message: 'Priority does not exist' });
  if (errors.length) throw new HttpError(400, 'Invalid input', errors);

  return prisma.$transaction(async (tx) => {
    // E1: use the category's default agent only if that user is still an active agent.
    const defaultAgent = category!.defaultAgentId
      ? await tx.user.findFirst({
          where: { id: category!.defaultAgentId, role: 'AGENT', active: true },
        })
      : null;

    // The row stays locked until commit, so two tickets cannot get the same number.
    const counter = await tx.ticketCounter.upsert({
      where: { id: 1 },
      create: { id: 1, lastValue: 1 },
      update: { lastValue: { increment: 1 } },
    });
    const createdAt = new Date();
    const created = await tx.ticket.create({
      data: {
        ...input,
        createdAt,
        dueAt: calculateDueAt(createdAt, priority!.resolutionHours),
        assignedAgentId: defaultAgent?.id ?? null,
        customerId: user.id, // always from the token, never from the request body
        ticketNumber: `TKT-${String(counter.lastValue).padStart(4, '0')}`,
      },
      include: summary,
    });
    if (defaultAgent)
      await tx.ticketHistory.create({
        data: {
          ticketId: created.id,
          changedById: null, // assigned by the system
          field: 'assignedAgentId',
          oldValue: null,
          newValue: String(defaultAgent.id),
        },
      });
    return withOverdue(created);
  });
}

function filterConditions(f: TicketFilters): Prisma.TicketWhereInput[] {
  const where: Prisma.TicketWhereInput[] = [];
  if (f.status) where.push({ status: f.status });
  if (f.priorityId) where.push({ priorityId: f.priorityId });
  if (f.categoryId) where.push({ categoryId: f.categoryId });
  if (f.assigneeId !== undefined) where.push({ assignedAgentId: f.assigneeId });
  if (f.from || f.toExclusive)
    where.push({ createdAt: { gte: f.from, lt: f.toExclusive } });
  if (f.search) {
    const match = { contains: f.search, mode: 'insensitive' as const };
    where.push({ OR: [{ title: match }, { ticketNumber: match }] });
  }
  return where;
}

export async function listTickets(user: AuthUser, filters: TicketFilters = {}) {
  const rows = await prisma.ticket.findMany({
    // Filters are ANDed with visibility, so they can only narrow what the user may see.
    where: { AND: [visibilityFilter(user), ...filterConditions(filters)] },
    include: summary,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  return rows.map((row) => withOverdue(row));
}

export async function getTicket(id: number, user: AuthUser) {
  const visibility = visibilityFilter(user);
  // Customers get no internal notes, and no files attached to internal notes.
  const isCustomer = user.role === 'CUSTOMER';

  const ticket = await prisma.ticket.findFirst({
    where: { AND: [{ id }, visibility] },
    include: {
      ...summary,
      rating: { select: { rating: true, comment: true, createdAt: true } },
      replies: {
        where: isCustomer ? { isInternal: false } : {},
        include: { author: person },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      },
      // History is shown to staff only.
      ...(isCustomer
        ? {}
        : {
            history: {
              include: { changedBy: person },
              orderBy: [{ changedAt: 'asc' as const }, { id: 'asc' as const }],
            },
          }),
      attachments: {
        where: isCustomer ? { OR: [{ replyId: null }, { reply: { isInternal: false } }] } : {},
        select: { id: true, replyId: true, fileName: true, uploadedAt: true },
      },
    },
  });
  if (ticket)
    return {
      ...withOverdue(ticket),
      attachments: ticket.attachments.map((a) => ({ ...a, fileType: mimeFromName(a.fileName) })),
    };

  const exists = await prisma.ticket.count({ where: { id } });
  throw exists
    ? new HttpError(403, 'You are not allowed to view this ticket')
    : new HttpError(404, 'Ticket not found');
}

// Allowed status changes. CLOSED is final.
const TRANSITIONS: Record<Status, Status[]> = {
  OPEN: ['IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'RESOLVED'],
  IN_PROGRESS: ['WAITING_FOR_CUSTOMER', 'RESOLVED'],
  WAITING_FOR_CUSTOMER: ['IN_PROGRESS', 'RESOLVED'],
  RESOLVED: ['IN_PROGRESS', 'CLOSED'],
  CLOSED: [],
};

// Locks the ticket row until the transaction ends, then reads it.
// Permission and status checks therefore use values that cannot change under us.
type Access = { customerId: number; assignedAgentId: number | null };

// Who may reply to or add files on a ticket.
export function canWorkOn(ticket: Access, user: AuthUser): boolean {
  return (
    user.role === 'ADMIN' ||
    (user.role === 'AGENT' && ticket.assignedAgentId === user.id) ||
    (user.role === 'CUSTOMER' && ticket.customerId === user.id)
  );
}

// Same rule as visibilityFilter, for a ticket that is already loaded.
export function canView(ticket: Access, user: AuthUser): boolean {
  return canWorkOn(ticket, user) || (user.role === 'AGENT' && ticket.assignedAgentId === null);
}

export async function lockTicket(tx: Prisma.TransactionClient, id: number) {
  const locked = await tx.ticket.updateMany({ where: { id }, data: { updatedAt: new Date() } });
  if (!locked.count) throw new HttpError(404, 'Ticket not found');
  return tx.ticket.findUniqueOrThrow({ where: { id } });
}

export function changeStatus(id: number, next: Status, user: AuthUser) {
  return prisma.$transaction(async (tx) => {
    const ticket = await lockTicket(tx, id);
    const allowed =
      user.role === 'ADMIN' || (user.role === 'AGENT' && ticket.assignedAgentId === user.id);
    if (!allowed) throw new HttpError(403, 'You are not allowed to change this ticket status');
    if (!TRANSITIONS[ticket.status as Status].includes(next))
      throw new HttpError(400, `Invalid status change from ${ticket.status} to ${next}`);

    const now = new Date();
    const dates: { resolvedAt?: Date | null; closedAt?: Date } = {};
    if (next === 'RESOLVED') dates.resolvedAt = now;
    else if (next === 'CLOSED') dates.closedAt = now;
    else dates.resolvedAt = null;

    await tx.ticketHistory.create({
      data: {
        ticketId: id,
        changedById: user.id,
        field: 'status',
        oldValue: ticket.status,
        newValue: next,
      },
    });
    const updated = await tx.ticket.update({
      where: { id },
      data: { status: next, ...dates },
      include: summary,
    });
    return withOverdue(updated);
  });
}

export function addReply(id: number, input: ReturnType<typeof parseReply>, user: AuthUser) {
  return prisma.$transaction(async (tx) => {
    const ticket = await lockTicket(tx, id);
    if (!canWorkOn(ticket, user))
      throw new HttpError(403, 'You are not allowed to reply to this ticket');
    if (input.isInternal && user.role === 'CUSTOMER')
      throw new HttpError(403, 'Customers cannot post internal notes');
    if (ticket.status === 'CLOSED') throw new HttpError(400, 'A closed ticket cannot be edited');

    const reply = await tx.ticketReply.create({
      data: { ticketId: id, authorId: user.id, ...input },
      include: { author: person },
    });

    if (user.role === 'CUSTOMER' && ticket.status === 'WAITING_FOR_CUSTOMER') {
      await tx.ticket.update({ where: { id }, data: { status: 'IN_PROGRESS' } });
      await tx.ticketHistory.create({
        data: {
          ticketId: id,
          changedById: user.id,
          field: 'status',
          oldValue: 'WAITING_FOR_CUSTOMER',
          newValue: 'IN_PROGRESS',
        },
      });
    }
    return reply;
  });
}

// One function covers assign (Admin), take from queue and reassign (Agent).
export function assignTicket(id: number, agentId: number, user: AuthUser) {
  return prisma.$transaction(async (tx) => {
    // The lock means two agents cannot both take the same ticket.
    const ticket = await lockTicket(tx, id);

    if (user.role === 'AGENT') {
      const isTake = ticket.assignedAgentId === null && agentId === user.id;
      const isOwn = ticket.assignedAgentId === user.id;
      if (!isTake && !isOwn)
        throw new HttpError(403, 'You can only take an unassigned ticket or reassign your own');
    } else if (user.role !== 'ADMIN') {
      throw new HttpError(403, 'You are not allowed to assign tickets');
    }

    if (ticket.status === 'CLOSED') throw new HttpError(400, 'A closed ticket cannot be edited');
    if (ticket.assignedAgentId === agentId)
      throw new HttpError(400, 'Ticket is already assigned to this agent');

    const agent = await tx.user.findFirst({ where: { id: agentId, role: 'AGENT', active: true } });
    if (!agent)
      throw new HttpError(400, 'Invalid input', [
        { field: 'agentId', message: 'Only an active agent can be assigned' },
      ]);

    await tx.ticketHistory.create({
      data: {
        ticketId: id,
        changedById: user.id,
        field: 'assignedAgentId',
        oldValue: ticket.assignedAgentId === null ? null : String(ticket.assignedAgentId),
        newValue: String(agentId),
      },
    });
    const updated = await tx.ticket.update({
      where: { id },
      // Reset the flag so that a new agent also receives the overdue alert.
      data: { assignedAgentId: agentId, overdueNotifiedAt: null },
      include: summary,
    });
    return withOverdue(updated);
  });
}

// Only the owner may reopen or rate, and only while the ticket is Resolved.
async function lockOwnResolvedTicket(tx: Prisma.TransactionClient, id: number, user: AuthUser) {
  const ticket = await lockTicket(tx, id);
  if (user.role !== 'CUSTOMER' || ticket.customerId !== user.id)
    throw new HttpError(403, 'Only the customer who owns this ticket can do this');
  if (ticket.status !== 'RESOLVED') throw new HttpError(400, 'The ticket is not Resolved');
  return ticket;
}

export function reopenTicket(id: number, user: AuthUser) {
  return prisma.$transaction(async (tx) => {
    const ticket = await lockOwnResolvedTicket(tx, id, user);
    const next: Status = ticket.assignedAgentId === null ? 'OPEN' : 'IN_PROGRESS';
    await tx.ticketHistory.create({
      data: {
        ticketId: id,
        changedById: user.id,
        field: 'status',
        oldValue: 'RESOLVED',
        newValue: next,
      },
    });
    // dueAt is not changed: the original SLA target still applies.
    const updated = await tx.ticket.update({
      where: { id },
      data: { status: next, resolvedAt: null },
      include: summary,
    });
    return withOverdue(updated);
  });
}

export function rateTicket(id: number, input: ReturnType<typeof parseRating>, user: AuthUser) {
  return prisma.$transaction(async (tx) => {
    await lockOwnResolvedTicket(tx, id, user);
    if (await tx.rating.findUnique({ where: { ticketId: id } }))
      throw new HttpError(409, 'This ticket has already been rated');
    return tx.rating.create({ data: { ticketId: id, ...input } });
  });
}
