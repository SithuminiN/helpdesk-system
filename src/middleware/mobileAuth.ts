import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from '../utils/httpError';

export type AuthUser = { id: number; role: 'CUSTOMER' | 'AGENT' | 'ADMIN' };
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express { interface Request { user?: AuthUser } }
}

/** Requires "Authorization: Bearer <accessToken>". */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new HttpError(401, 'UNAUTHORIZED', 'Missing token'));
  try {
    const p = jwt.verify(header.slice(7), env.jwtSecret) as { sub: string; role: AuthUser['role'] };
    req.user = { id: Number(p.sub), role: p.role };
    next();
  } catch {
    next(new HttpError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
  }
}

/** Role check, e.g. requireRole('AGENT', 'ADMIN'). Always enforced on the backend. */
export const requireRole = (...roles: AuthUser['role'][]) =>
  (req: Request, _res: Response, next: NextFunction) =>
    req.user && roles.includes(req.user.role) ? next() : next(new HttpError(403, 'FORBIDDEN', 'Not allowed'));
