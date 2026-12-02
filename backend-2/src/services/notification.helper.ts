// Placeholder owned by Backend 3. Replace it with the shared notification helper.
import { Prisma } from '@prisma/client';

export function notify(
  tx: Prisma.TransactionClient,
  data: { userId: number; ticketId: number; message: string },
) {
  return tx.notification.create({ data });
}
