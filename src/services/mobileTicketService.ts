import { TicketStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthUser } from '../middleware/mobileAuth';
import { HttpError } from '../utils/httpError';
import { nextTicketNumber } from './ticketNumber';

const MAX_PAGE_SIZE = 50;

const compact = (t: any) => ({
  id: t.id,
  ticketNumber: t.ticketNumber,
  title: t.title,
  status: t.status,
  priority: t.priority?.name,
  category: t.category?.name,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
});

/** Customer -> own tickets; Agent -> assigned tickets; Admin -> all. */
export async function listTickets(user: AuthUser, q: { page?: string; pageSize?: string; status?: string }) {
  const page = Math.max(1, parseInt(q.page ?? '1', 10) || 1);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(q.pageSize ?? '20', 10) || 20));

  const where: any = {};
  if (user.role === 'CUSTOMER') where.customerId = user.id;
  if (user.role === 'AGENT') where.assignedAgentId = user.id;
  if (q.status) {
    if (!(q.status in TicketStatus)) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid status filter');
    where.status = q.status;
  }

  const [total, rows] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { priority: true, category: true },
    }),
  ]);
  return { items: rows.map(compact), page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
}

export async function createTicket(
  user: AuthUser,
  b: { title?: string; description?: string; categoryId?: number; priorityId?: number },
) {
  const title = (b.title ?? '').trim();
  const description = (b.description ?? '').trim();
  if (title.length < 5 || title.length > 150)
    throw new HttpError(400, 'VALIDATION_ERROR', 'Title must be 5-150 characters');
  if (!description) throw new HttpError(400, 'VALIDATION_ERROR', 'Description is required');

  const [category, priority] = await Promise.all([
    prisma.category.findUnique({ where: { id: Number(b.categoryId) } }),
    prisma.priority.findUnique({ where: { id: Number(b.priorityId) } }),
  ]);
  if (!category || !category.active) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid category');
  if (!priority) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid priority');

  const ticket = await prisma.$transaction(async (tx) =>
    tx.ticket.create({
      data: {
        ticketNumber: await nextTicketNumber(tx),
        title,
        description,
        customerId: user.id,
        categoryId: category.id,
        priorityId: priority.id,
        status: TicketStatus.OPEN,
        assignedAgentId: category.defaultAgentId ?? null, // simple auto-assign; Backend 2 may refine
        dueAt: new Date(Date.now() + priority.resolutionHours * 3600_000), // UTC
      },
      include: { priority: true, category: true },
    }),
  );
  return compact(ticket);
}

export async function getTicket(user: AuthUser, id: number) {
  const t = await prisma.ticket.findUnique({
    where: { id },
    include: {
      priority: true,
      category: true,
      customer: { select: { id: true, name: true } },
      assignedAgent: { select: { id: true, name: true } },
      replies: { orderBy: { createdAt: 'asc' }, include: { author: { select: { id: true, name: true, role: true } } } },
    },
  });
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Ticket not found');

  const allowed =
    user.role === 'ADMIN' ||
    (user.role === 'CUSTOMER' && t.customerId === user.id) ||
    (user.role === 'AGENT' && t.assignedAgentId === user.id);
  if (!allowed) throw new HttpError(403, 'FORBIDDEN', 'Not allowed');

  // Internal notes are NEVER returned to customers
  const replies = t.replies
    .filter((r) => user.role !== 'CUSTOMER' || !r.isInternal)
    .map((r) => ({
      id: r.id, message: r.message, isInternal: r.isInternal, createdAt: r.createdAt, author: r.author,
    }));

  return {
    ...compact(t),
    description: t.description,
    dueAt: t.dueAt,
    customer: t.customer,
    assignedAgent: t.assignedAgent,
    replies,
  };
}

export const listCategories = () =>
  prisma.category.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: 'asc' } });

export const listPriorities = () =>
  prisma.priority.findMany({ select: { id: true, name: true }, orderBy: { id: 'asc' } });
