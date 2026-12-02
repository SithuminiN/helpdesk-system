import { prisma } from '../lib/prisma';
import { notify } from './notification.helper';

export function autoCloseDays(): number {
  const days = Number(process.env.AUTO_CLOSE_DAYS);
  return Number.isInteger(days) && days > 0 ? days : 3;
}

export async function autoCloseResolved(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - autoCloseDays() * 24 * 60 * 60 * 1000);
  const due = { status: 'RESOLVED' as const, resolvedAt: { lte: cutoff } };
  const tickets = await prisma.ticket.findMany({ where: due, select: { id: true } });
  let closed = 0;

  for (const { id } of tickets) {
    await prisma.$transaction(async (tx) => {
      // The condition is checked again: the customer may have just reopened the ticket.
      const result = await tx.ticket.updateMany({
        where: { id, ...due },
        data: { status: 'CLOSED', closedAt: now },
      });
      if (!result.count) return;
      await tx.ticketHistory.create({
        data: {
          ticketId: id,
          changedById: null, // null = changed by the system
          field: 'status',
          oldValue: 'RESOLVED',
          newValue: 'CLOSED',
        },
      });
      closed++;
    });
  }
  return closed;
}

export async function notifyOverdue(now = new Date()): Promise<number> {
  const pending = {
    dueAt: { lt: now },
    status: { notIn: ['RESOLVED' as const, 'CLOSED' as const] },
    assignedAgentId: { not: null },
    overdueNotifiedAt: null,
  };
  const tickets = await prisma.ticket.findMany({ where: pending, select: { id: true } });
  let sent = 0;

  for (const { id } of tickets) {
    await prisma.$transaction(async (tx) => {
      // Claim the ticket first, so the same alert is never sent twice.
      const claim = await tx.ticket.updateMany({
        where: { id, ...pending },
        data: { overdueNotifiedAt: now },
      });
      if (!claim.count) return;
      const ticket = await tx.ticket.findUniqueOrThrow({ where: { id } });
      await notify(tx, {
        userId: ticket.assignedAgentId!,
        ticketId: id,
        message: `Ticket ${ticket.ticketNumber} is overdue`,
      });
      sent++;
    });
  }
  return sent;
}
