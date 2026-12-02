// Shared Prisma client. If Backend 1 already created one, delete this and import theirs.
import { PrismaClient } from '@prisma/client';
export const prisma = new PrismaClient();
