// Safe ticket numbers (design decision #2): counter row updated atomically inside the transaction,
// so two tickets created at the same moment never get the same number.
// Uses Backend 2's TicketCounter model (id = 1, lastValue). Same counter as the web API.
import { Prisma } from '@prisma/client';

export async function nextTicketNumber(tx: Prisma.TransactionClient): Promise<string> {
  const row = await tx.ticketCounter.upsert({
    where: { id: 1 },
    update: { lastValue: { increment: 1 } },
    create: { id: 1, lastValue: 1 },
  });
  return `TKT-${String(row.lastValue).padStart(4, '0')}`;
}
