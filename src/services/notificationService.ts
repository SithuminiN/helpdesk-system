// Notification helper: saves the in-app notification and (optionally) queues an email.
// Pass an `outbox` array, then call flushEmails(outbox) AFTER the transaction commits.
import { Prisma } from '@prisma/client';
import { Mail } from './emailService';

export async function notify(
  tx: Prisma.TransactionClient,
  userId: number | null | undefined,
  ticketId: number,
  message: string,
  outbox?: Mail[],
) {
  if (!userId) return;
  await tx.notification.create({ data: { userId, ticketId, message, isRead: false } });
  outbox?.push({ userId, subject: `HelpDesk Pro: ${message}`, text: `${message}\n\nOpen the app to view the ticket.` });
}
