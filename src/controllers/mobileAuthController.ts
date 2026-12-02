import { NextFunction, Request, Response } from 'express';
import * as auth from '../services/authService';

type H = (req: Request, res: Response) => Promise<void>;
const wrap = (fn: H) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

export const login = wrap(async (req, res) => {
  const { email, password, deviceInfo } = req.body ?? {};
  res.status(200).json(await auth.mobileLogin(email, password, deviceInfo));
});
export const refresh = wrap(async (req, res) => {
  res.status(200).json(await auth.mobileRefresh(req.body?.refreshToken));
});
export const logout = wrap(async (req, res) => {
  await auth.mobileLogout(req.body?.refreshToken);
  res.status(200).json({ success: true });
});
