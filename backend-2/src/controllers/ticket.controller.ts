import { Request, Response, NextFunction } from 'express';
import * as tickets from '../services/ticket.service';
import * as attachments from '../services/attachment.service';
import { HttpError } from '../utils/httpError';
import { parseCreateTicket, parseId, parseStatus, parseReply, parseAssign, parseFilters, parseRating } from '../utils/ticketValidation';

// Assumes Backend 1's auth middleware sets req.user = { id, role }.
function currentUser(req: Request): tickets.AuthUser {
  const user = (req as Request & { user?: tickets.AuthUser }).user;
  if (!user) throw new HttpError(401, 'Not logged in or invalid token');
  return user;
}

function handle(status: number, action: (req: Request) => Promise<unknown>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await action(req);
      res.status(status).json({ success: true, data });
    } catch (err) {
      if (err instanceof HttpError) {
        res.status(err.status).json({ success: false, message: err.message, errors: err.errors });
        return;
      }
      next(err); // unexpected errors go to the shared error handler (500)
    }
  };
}

export const create = handle(201, async (req) => {
  const user = currentUser(req);
  return tickets.createTicket(parseCreateTicket(req.body), user);
});

export const list = handle(200, async (req) => {
  const user = currentUser(req);
  return tickets.listTickets(user, parseFilters(req.query as Record<string, unknown>));
});

export const details = handle(200, async (req) => {
  const user = currentUser(req);
  return tickets.getTicket(parseId(req.params.id), user);
});

export const changeStatus = handle(200, async (req) => {
  const user = currentUser(req);
  return tickets.changeStatus(parseId(req.params.id), parseStatus(req.body), user);
});

export const reply = handle(201, async (req) => {
  const user = currentUser(req);
  return tickets.addReply(parseId(req.params.id), parseReply(req.body), user);
});

export const assign = handle(200, async (req) => {
  const user = currentUser(req);
  return tickets.assignTicket(parseId(req.params.id), parseAssign(req.body), user);
});

export const upload = handle(201, async (req) => {
  const user = currentUser(req);
  const file = (req as Request & { file?: { originalname: string; buffer: Buffer } }).file;
  if (!file)
    throw new HttpError(400, 'Invalid input', [{ field: 'file', message: 'A file is required' }]);
  const raw = req.body?.replyId;
  const replyId = raw === undefined || raw === '' ? null : Number(raw);
  if (replyId !== null && !(Number.isInteger(replyId) && replyId > 0 && replyId <= 2147483647))
    throw new HttpError(400, 'Invalid input', [{ field: 'replyId', message: 'Invalid replyId' }]);
  // Multer reads names as latin1; convert so that Tamil and Sinhala names stay correct.
  const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
  return attachments.addAttachment(
    parseId(req.params.id),
    { originalName, data: file.buffer },
    replyId,
    user,
  );
});

export async function download(req: Request, res: Response, next: NextFunction) {
  try {
    const file = await attachments.getAttachmentFile(
      parseId(req.params.id, 'Attachment not found'),
      currentUser(req),
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.download(file.fullPath, file.fileName, (err) => {
      if (err && !res.headersSent) next(err);
    });
  } catch (err) {
    if (err instanceof HttpError) {
      res.status(err.status).json({ success: false, message: err.message, errors: err.errors });
      return;
    }
    next(err);
  }
}

export const reopen = handle(200, async (req) => {
  const user = currentUser(req);
  return tickets.reopenTicket(parseId(req.params.id), user);
});

export const rate = handle(201, async (req) => {
  const user = currentUser(req);
  return tickets.rateTicket(parseId(req.params.id), parseRating(req.body), user);
});
