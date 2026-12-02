// NOTE: Backend 1 has src/utils/prisma.ts. Once the team agrees, import theirs here to avoid two clients.
// Shared Prisma client. If Backend 1 already created one, delete this and import theirs.
import { PrismaClient } from '@prisma/client';
export const prisma = new PrismaClient();
