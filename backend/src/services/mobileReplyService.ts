import { TicketStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthUser } from '../middleware/auth';
import { HttpError } from '../utils/httpError';
import { notify } from './notificationService';

// Allowed status moves. Keep in sync with Backend 2's web rules (same business rules once).
const TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  Open: ['InProgress', 'WaitingForCustomer', 'Resolved'],
  InProgress: ['WaitingForCustomer', 'Resolved'],
  WaitingForCustomer: ['InProgress', 'Resolved'],
  Resolved: ['InProgress', 'Closed'],
  Closed: [],
} as any;

export async function loadTicketFor(user: AuthUser, id: number) {
  const t = await prisma.ticket.findUnique({ where: { id } });
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Ticket not found');
  const isOwner = user.role === 'Customer' && t.customerId === user.id;
  const isAssigned = user.role === 'Agent' && t.assignedAgentId === user.id;
  if (!(user.role === 'Admin' || isOwner || isAssigned)) throw new HttpError(403, 'FORBIDDEN', 'Not allowed');
  return t;
}

export async function addReply(user: AuthUser, ticketId: number, b: { message?: string; isInternal?: boolean }) {
  const message = (b.message ?? '').trim();
  if (!message) throw new HttpError(400, 'VALIDATION_ERROR', 'Message is required');
  const isInternal = b.isInternal === true;
  if (isInternal && user.role === 'Customer')
    throw new HttpError(403, 'FORBIDDEN', 'Customers cannot post internal notes');

  const t = await loadTicketFor(user, ticketId);
  if (t.status === 'Closed') throw new HttpError(400, 'TICKET_CLOSED', 'Closed tickets cannot be edited');

  return prisma.$transaction(async (tx) => {
    const reply = await tx.ticketReply.create({
      data: { ticketId, authorId: user.id, message, isInternal },
    });

    // Customer reply on "Waiting for Customer" -> back to "In Progress"
    if (user.role === 'Customer' && t.status === 'WaitingForCustomer') {
      await tx.ticket.update({ where: { id: ticketId }, data: { status: 'InProgress' } });
      await tx.ticketHistory.create({
        data: { ticketId, changedById: user.id, field: 'status', oldValue: 'WaitingForCustomer', newValue: 'InProgress' },
      });
    } else {
      await tx.ticket.update({ where: { id: ticketId }, data: { updatedAt: new Date() } });
    }

    // Notify the other side (never notify customer about internal notes)
    if (user.role === 'Customer') await notify(tx, t.assignedAgentId, ticketId, `New reply on ${t.ticketNumber}`);
    else if (!isInternal) await notify(tx, t.customerId, ticketId, `New reply on ${t.ticketNumber}`);

    return { id: reply.id, message: reply.message, isInternal: reply.isInternal, createdAt: reply.createdAt, authorId: user.id };
  });
}

export async function changeStatus(user: AuthUser, ticketId: number, statusRaw?: string) {
  if (user.role === 'Customer') throw new HttpError(403, 'FORBIDDEN', 'Only agents can change status');
  if (!statusRaw || !(statusRaw in TicketStatus)) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid status');
  const next = statusRaw as TicketStatus;

  const t = await loadTicketFor(user, ticketId);
  if (!TRANSITIONS[t.status].includes(next))
    throw new HttpError(400, 'INVALID_STATUS_CHANGE', `Cannot change status from ${t.status} to ${next}`);

  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const updated = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        status: next,
        resolvedAt: next === 'Resolved' ? now : t.resolvedAt,
        closedAt: next === 'Closed' ? now : t.closedAt,
      },
    });
    await tx.ticketHistory.create({
      data: { ticketId, changedById: user.id, field: 'status', oldValue: t.status, newValue: next },
    });
    await notify(tx, t.customerId, ticketId, `${t.ticketNumber} status changed to ${next}`);
    return { id: updated.id, ticketNumber: updated.ticketNumber, status: updated.status, updatedAt: updated.updatedAt };
  });
}
