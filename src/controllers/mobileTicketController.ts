import { NextFunction, Request, Response } from 'express';
import * as svc from '../services/mobileTicketService';
import { HttpError } from '../utils/httpError';

type H = (req: Request, res: Response) => Promise<void>;
const wrap = (fn: H) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

const idParam = (req: Request) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid id');
  return id;
};

export const list = wrap(async (req, res) => {
  res.json(await svc.listTickets(req.user!, req.query as any));
});
export const create = wrap(async (req, res) => {
  res.status(201).json(await svc.createTicket(req.user!, req.body ?? {}));
});
export const details = wrap(async (req, res) => {
  res.json(await svc.getTicket(req.user!, idParam(req)));
});
export const categories = wrap(async (_req, res) => { res.json(await svc.listCategories()); });
export const priorities = wrap(async (_req, res) => { res.json(await svc.listPriorities()); });

import * as replySvc from '../services/mobileReplyService';
export const addReply = wrap(async (req, res) => {
  res.status(201).json(await replySvc.addReply(req.user!, idParam(req), req.body ?? {}));
});
export const changeStatus = wrap(async (req, res) => {
  res.json(await replySvc.changeStatus(req.user!, idParam(req), req.body?.status));
});

import * as misc from '../services/mobileMiscService';
export const addAttachment = wrap(async (req, res) => {
  res.status(201).json(await misc.addAttachment(req.user!, idParam(req), req.file));
});
export const notifications = wrap(async (req, res) => { res.json(await misc.listNotifications(req.user!, req.query as any)); });
export const readNotification = wrap(async (req, res) => { res.json(await misc.markRead(req.user!, idParam(req))); });
export const deviceToken = wrap(async (req, res) => { res.json(await misc.registerDeviceToken(req.user!, req.body ?? {})); });
export const getProfile = wrap(async (req, res) => { res.json(await misc.getProfile(req.user!)); });
export const updateProfile = wrap(async (req, res) => { res.json(await misc.updateProfile(req.user!, req.body ?? {})); });
