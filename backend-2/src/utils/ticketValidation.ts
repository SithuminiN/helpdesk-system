import { HttpError, FieldError } from './httpError';

const MAX_INT = 2147483647;

const isId = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= MAX_INT;

export function parseCreateTicket(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const title = typeof b.title === 'string' ? b.title.trim() : '';
  const description = typeof b.description === 'string' ? b.description.trim() : '';
  const errors: FieldError[] = [];

  if (title.length < 5 || title.length > 150)
    errors.push({ field: 'title', message: 'Title must be 5 to 150 characters' });
  if (!description)
    errors.push({ field: 'description', message: 'Description is required' });
  if (!isId(b.categoryId))
    errors.push({ field: 'categoryId', message: 'A valid category is required' });
  if (!isId(b.priorityId))
    errors.push({ field: 'priorityId', message: 'A valid priority is required' });

  if (errors.length) throw new HttpError(400, 'Invalid input', errors);
  return {
    title,
    description,
    categoryId: b.categoryId as number,
    priorityId: b.priorityId as number,
  };
}

export function parseId(value: unknown, notFound = 'Ticket not found'): number {
  const id = Number(value);
  if (!isId(id)) throw new HttpError(404, notFound);
  return id;
}

const STATUSES = ['OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'RESOLVED', 'CLOSED'] as const;
export type Status = (typeof STATUSES)[number];

export function parseStatus(body: unknown): Status {
  const status = ((body ?? {}) as Record<string, unknown>).status;
  if (!STATUSES.includes(status as Status))
    throw new HttpError(400, 'Invalid input', [
      { field: 'status', message: `Status must be one of: ${STATUSES.join(', ')}` },
    ]);
  return status as Status;
}

export function parseReply(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const message = typeof b.message === 'string' ? b.message.trim() : '';
  const errors: FieldError[] = [];
  if (!message) errors.push({ field: 'message', message: 'Message is required' });
  // Strict check: a value such as "true" must never be saved as a public reply.
  if (b.isInternal !== undefined && typeof b.isInternal !== 'boolean')
    errors.push({ field: 'isInternal', message: 'isInternal must be true or false' });
  if (errors.length) throw new HttpError(400, 'Invalid input', errors);
  return { message, isInternal: b.isInternal === true };
}

export function parseAssign(body: unknown): number {
  const agentId = ((body ?? {}) as Record<string, unknown>).agentId;
  if (!isId(agentId))
    throw new HttpError(400, 'Invalid input', [
      { field: 'agentId', message: 'A valid agent is required' },
    ]);
  return agentId;
}

export type TicketFilters = {
  status?: Status;
  priorityId?: number;
  categoryId?: number;
  assigneeId?: number | null; // null = unassigned
  from?: Date;
  toExclusive?: Date;
  search?: string;
};

// Dates are YYYY-MM-DD and are read as UTC days.
function parseDay(value: string): Date | null {
  const date = new Date(`${value}T00:00:00.000Z`);
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value);
  return valid ? date : null;
}

export function parseFilters(query: Record<string, unknown>): TicketFilters {
  const filters: TicketFilters = {};
  const errors: FieldError[] = [];
  const fail = (field: string, message = `Invalid ${field}`) => errors.push({ field, message });

  const read = (field: string): string | undefined => {
    const value = query[field];
    if (value === undefined || value === '') return undefined;
    if (typeof value === 'string') return value.trim() || undefined;
    fail(field); // repeated or nested query values
    return undefined;
  };

  const status = read('status');
  if (status) {
    if (STATUSES.includes(status as Status)) filters.status = status as Status;
    else fail('status');
  }

  for (const field of ['priorityId', 'categoryId', 'assigneeId'] as const) {
    const value = read(field);
    if (!value) continue;
    if (field === 'assigneeId' && value === 'unassigned') filters.assigneeId = null;
    else if (isId(Number(value))) filters[field] = Number(value);
    else fail(field);
  }

  const from = read('from');
  if (from) {
    const date = parseDay(from);
    if (date) filters.from = date;
    else fail('from', 'Use the format YYYY-MM-DD');
  }
  const to = read('to');
  if (to) {
    const date = parseDay(to);
    if (date) filters.toExclusive = new Date(date.getTime() + 24 * 60 * 60 * 1000);
    else fail('to', 'Use the format YYYY-MM-DD');
  }
  if (filters.from && filters.toExclusive && filters.from >= filters.toExclusive)
    fail('to', '"to" must not be before "from"');

  filters.search = read('search');

  if (errors.length) throw new HttpError(400, 'Invalid input', errors);
  return filters;
}

export function parseRating(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const rating = b.rating;
  const errors: FieldError[] = [];
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5)
    errors.push({ field: 'rating', message: 'Rating must be a whole number from 1 to 5' });
  if (b.comment !== undefined && b.comment !== null && typeof b.comment !== 'string')
    errors.push({ field: 'comment', message: 'Comment must be text' });
  const comment = typeof b.comment === 'string' ? b.comment.trim() : '';
  if (comment.length > 1000)
    errors.push({ field: 'comment', message: 'Comment must be 1000 characters or fewer' });
  if (errors.length) throw new HttpError(400, 'Invalid input', errors);
  return { rating: rating as number, comment: comment || null };
}
