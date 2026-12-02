// Safe ticket numbers (design decision #2): counter row updated atomically inside the transaction,
// so two tickets created at the same moment never get the same number.
// REQUIRES a model in schema.prisma:  model TicketCounter { id Int @id  last Int @default(0) }
// (If Backend 2 uses a DB sequence instead, replace this file's function body only.)
import { Prisma } from '@prisma/client';

export async function nextTicketNumber(tx: Prisma.TransactionClient): Promise<string> {
  const row = await tx.ticketCounter.upsert({
    where: { id: 1 },
    update: { last: { increment: 1 } },
    create: { id: 1, last: 1 },
  });
  return `TKT-${String(row.last).padStart(4, '0')}`;
}
