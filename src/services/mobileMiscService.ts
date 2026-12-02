import fs from 'fs';
import path from 'path';
import { prisma } from '../config/prisma';
import { AuthUser } from '../middleware/mobileAuth';
import { HttpError } from '../utils/httpError';
import { loadTicketFor } from './mobileReplyService';

// ---------- Attachments ----------
export async function addAttachment(user: AuthUser, ticketId: number, file?: Express.Multer.File) {
  if (!file) throw new HttpError(400, 'VALIDATION_ERROR', 'Image file is required (field name "file")');
  try {
    const t = await loadTicketFor(user, ticketId); // 404 / 403 checks
    if (t.status === 'CLOSED') throw new HttpError(400, 'TICKET_CLOSED', 'Closed tickets cannot be edited');
    const a = await prisma.attachment.create({
      data: {
        ticketId,
        fileName: path.basename(file.originalname),
        filePath: file.filename, // stored name only; served via a checked download endpoint
        uploadedById: user.id,
      },
    });
    return { id: a.id, fileName: a.fileName, ticketId, uploadedAt: a.uploadedAt };
  } catch (e) {
    fs.unlink(file.path, () => {}); // don't keep files for rejected requests
    throw e;
  }
}

// ---------- Notifications ----------
export async function listNotifications(user: AuthUser, q: { page?: string; pageSize?: string }) {
  const page = Math.max(1, parseInt(q.page ?? '1', 10) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(q.pageSize ?? '20', 10) || 20));
  const where = { userId: user.id };
  const [total, unreadCount, items] = await Promise.all([
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { ...where, isRead: false } }),
    prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
  ]);
  return { items, page, pageSize, total, unreadCount };
}

export async function markRead(user: AuthUser, id: number) {
  const n = await prisma.notification.findUnique({ where: { id } });
  if (!n || n.userId !== user.id) throw new HttpError(404, 'NOT_FOUND', 'Notification not found');
  return prisma.notification.update({ where: { id }, data: { isRead: true } });
}

// ---------- Device token (push, E8) ----------
export async function registerDeviceToken(user: AuthUser, b: { token?: string; platform?: string }) {
  const token = (b.token ?? '').trim();
  const platform = (b.platform ?? '').trim().toLowerCase();
  if (!token) throw new HttpError(400, 'VALIDATION_ERROR', 'token is required');
  if (!['android', 'ios'].includes(platform)) throw new HttpError(400, 'VALIDATION_ERROR', 'platform must be android or ios');

  const existing = await prisma.deviceToken.findFirst({ where: { token } });
  if (existing) await prisma.deviceToken.update({ where: { id: existing.id }, data: { userId: user.id, platform } });
  else await prisma.deviceToken.create({ data: { userId: user.id, token, platform } });
  return { registered: true };
}

// ---------- Profile ----------
const profileSelect = { id: true, name: true, email: true, role: true, createdAt: true } as const;

export const getProfile = (user: AuthUser) => prisma.user.findUnique({ where: { id: user.id }, select: profileSelect });

export async function updateProfile(user: AuthUser, b: { name?: string }) {
  const name = (b.name ?? '').trim();
  if (name.length < 2 || name.length > 100) throw new HttpError(400, 'VALIDATION_ERROR', 'Name must be 2-100 characters');
  // role, email and active cannot be changed from the profile endpoint
  return prisma.user.update({ where: { id: user.id }, data: { name }, select: profileSelect });
}
