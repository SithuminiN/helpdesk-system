// Notification table helper (used by replies, status change, assignment).
import { Prisma } from '@prisma/client';

export async function notify(
  tx: Prisma.TransactionClient,
  userId: number | null | undefined,
  ticketId: number,
  message: string,
) {
  if (!userId) return;
  await tx.notification.create({ data: { userId, ticketId, message, isRead: false } });
}
