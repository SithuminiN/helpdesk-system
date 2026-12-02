import { NextFunction, Request, Response } from 'express';
import * as svc from '../services/replyTemplateService';

type H = (req: Request, res: Response) => Promise<void>;
const wrap = (fn: H) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

export const list = wrap(async (_req, res) => { res.json(await svc.listTemplates()); });
export const create = wrap(async (req, res) => { res.status(201).json(await svc.createTemplate(req.user!, req.body ?? {})); });
