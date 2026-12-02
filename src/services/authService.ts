// Shared by web and mobile so business rules are written once.
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { HttpError } from '../utils/httpError';

const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex');

const signAccess = (user: { id: number; role: string }) =>
  jwt.sign({ role: user.role }, env.jwtSecret, { subject: String(user.id), expiresIn: env.accessTokenTtl as any });

const publicUser = (u: { id: number; name: string; email: string; role: string }) =>
  ({ id: u.id, name: u.name, email: u.email, role: u.role });

export async function mobileLogin(emailRaw: string, password: string, deviceInfo?: string) {
  const email = (emailRaw ?? '').trim().toLowerCase(); // emails stored lowercase
  if (!email || !password) throw new HttpError(400, 'VALIDATION_ERROR', 'Email and password are required');

  const user = await prisma.user.findUnique({ where: { email } });
  // Same message for wrong email / wrong password / inactive user
  const ok = user && user.active && (await bcrypt.compare(password, user.passwordHash));
  if (!user || !ok) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');

  const refreshToken = crypto.randomBytes(48).toString('hex');
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(refreshToken), // only the hash is stored
      deviceInfo: deviceInfo ?? null,
      expiresAt: new Date(Date.now() + env.refreshTokenDays * 86400_000),
      revoked: false,
    },
  });
  return { accessToken: signAccess(user), refreshToken, user: publicUser(user) };
}

export async function mobileRefresh(refreshToken: string) {
  if (!refreshToken) throw new HttpError(400, 'VALIDATION_ERROR', 'refreshToken is required');
  const row = await prisma.refreshToken.findFirst({
    where: { tokenHash: sha256(refreshToken) },
    include: { user: true },
  });
  if (!row || row.revoked || row.expiresAt < new Date() || !row.user.active)
    throw new HttpError(401, 'TOKEN_REVOKED', 'Refresh token revoked or expired');
  return { accessToken: signAccess(row.user) };
}

export async function mobileLogout(refreshToken: string) {
  if (!refreshToken) throw new HttpError(400, 'VALIDATION_ERROR', 'refreshToken is required');
  await prisma.refreshToken.updateMany({ where: { tokenHash: sha256(refreshToken) }, data: { revoked: true } });
}
