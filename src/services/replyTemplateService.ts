import { prisma } from '../config/prisma';
import { AuthUser } from '../middleware/mobileAuth';
import { HttpError } from '../utils/httpError';

export const listTemplates = () =>
  prisma.replyTemplate.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true, body: true } });

export async function createTemplate(user: AuthUser, b: { title?: string; body?: string }) {
  const title = (b.title ?? '').trim();
  const body = (b.body ?? '').trim();
  if (title.length < 2 || title.length > 100) throw new HttpError(400, 'VALIDATION_ERROR', 'Title must be 2-100 characters');
  if (!body) throw new HttpError(400, 'VALIDATION_ERROR', 'Body is required');
  return prisma.replyTemplate.create({ data: { title, body, createdById: user.id }, select: { id: true, title: true, body: true } });
}
