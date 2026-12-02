import { TicketStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AuthUser } from '../middleware/mobileAuth';
import { HttpError } from '../utils/httpError';
import { notify } from './notificationService';
import { emailUser } from './emailService';

// Allowed status moves. Keep in sync with Backend 2's web rules (same business rules once).
const TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'RESOLVED'],
  IN_PROGRESS: ['WAITING_FOR_CUSTOMER', 'RESOLVED'],
  WAITING_FOR_CUSTOMER: ['IN_PROGRESS', 'RESOLVED'],
  RESOLVED: ['IN_PROGRESS', 'CLOSED'],
  CLOSED: [],
};

export async function loadTicketFor(user: AuthUser, id: number) {
  const t = await prisma.ticket.findUnique({ where: { id } });
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Ticket not found');
  const isOwner = user.role === 'CUSTOMER' && t.customerId === user.id;
  const isAssigned = user.role === 'AGENT' && t.assignedAgentId === user.id;
  if (!(user.role === 'ADMIN' || isOwner || isAssigned)) throw new HttpError(403, 'FORBIDDEN', 'Not allowed');
  return t;
}

export async function addReply(user: AuthUser, ticketId: number, b: { message?: string; isInternal?: boolean }) {
  const message = (b.message ?? '').trim();
  if (!message) throw new HttpError(400, 'VALIDATION_ERROR', 'Message is required');
  const isInternal = b.isInternal === true;
  if (isInternal && user.role === 'CUSTOMER')
    throw new HttpError(403, 'FORBIDDEN', 'Customers cannot post internal notes');

  const t = await loadTicketFor(user, ticketId);
  if (t.status === 'CLOSED') throw new HttpError(400, 'TICKET_CLOSED', 'Closed tickets cannot be edited');

  const result = await prisma.$transaction(async (tx) => {
    const reply = await tx.ticketReply.create({
      data: { ticketId, authorId: user.id, message, isInternal },
    });

    // Customer reply on "Waiting for Customer" -> back to "In Progress"
    if (user.role === 'CUSTOMER' && t.status === 'WAITING_FOR_CUSTOMER') {
      await tx.ticket.update({ where: { id: ticketId }, data: { status: 'IN_PROGRESS' } });
      await tx.ticketHistory.create({
        data: { ticketId, changedById: user.id, field: 'status', oldValue: 'WAITING_FOR_CUSTOMER', newValue: 'IN_PROGRESS' },
      });
    } else {
      await tx.ticket.update({ where: { id: ticketId }, data: { updatedAt: new Date() } });
    }

    // Notify the other side (never notify customer about internal notes)
    if (user.role === 'CUSTOMER') await notify(tx, t.assignedAgentId, ticketId, `New reply on ${t.ticketNumber}`);
    else if (!isInternal) await notify(tx, t.customerId, ticketId, `New reply on ${t.ticketNumber}`);

    return { id: reply.id, message: reply.message, isInternal: reply.isInternal, createdAt: reply.createdAt, authorId: user.id };
  });

  // After commit: email the other side (never about internal notes)
  const subject = `New reply on ${t.ticketNumber}`;
  if (user.role === 'CUSTOMER') emailUser(t.assignedAgentId, subject, `The customer replied on ${t.ticketNumber}: ${t.title}`);
  else if (!isInternal) emailUser(t.customerId, subject, `We replied to your ticket ${t.ticketNumber}: ${t.title}`);
  return result;
}

export async function changeStatus(user: AuthUser, ticketId: number, statusRaw?: string) {
  if (user.role === 'CUSTOMER') throw new HttpError(403, 'FORBIDDEN', 'Only agents can change status');
  if (!statusRaw || !(statusRaw in TicketStatus)) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid status');
  const next = statusRaw as TicketStatus;

  const t = await loadTicketFor(user, ticketId);
  if (!TRANSITIONS[t.status].includes(next))
    throw new HttpError(400, 'INVALID_STATUS_CHANGE', `Cannot change status from ${t.status} to ${next}`);

  const result = await prisma.$transaction(async (tx) => {
    const now = new Date();
    const updated = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        status: next,
        resolvedAt: next === 'RESOLVED' ? now : t.resolvedAt,
        closedAt: next === 'CLOSED' ? now : t.closedAt,
      },
    });
    await tx.ticketHistory.create({
      data: { ticketId, changedById: user.id, field: 'status', oldValue: t.status, newValue: next },
    });
    await notify(tx, t.customerId, ticketId, `${t.ticketNumber} status changed to ${next}`);
    return { id: updated.id, ticketNumber: updated.ticketNumber, status: updated.status, updatedAt: updated.updatedAt };
  });
  emailUser(t.customerId, `${t.ticketNumber} status: ${next}`, `Your ticket ${t.ticketNumber} (${t.title}) is now ${next}.`);
  return result;
}
