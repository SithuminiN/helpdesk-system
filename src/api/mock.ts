// In-memory fake backend so this part runs without the real API. Used only when VITE_API_URL is empty.
// All names and numbers are fictional sample data.
import { ApiError } from './client'
import type { Article, Category, Priority, Report, ReportRow, Status, User, DashboardSummary } from '../types'
import { STATUSES } from '../types'

const H = 3600e3, now = Date.now()
const iso = (ms: number) => new Date(ms).toISOString()
const users: User[] = ([
  [1, 'Nimali Perera', 'admin@helpdesk.test', 'Admin'], [2, 'Kasun Fernando', 'agent1@helpdesk.test', 'Agent'],
  [3, 'Tharushi Silva', 'agent2@helpdesk.test', 'Agent'], [4, 'Sanduni Wickrama', 'customer1@helpdesk.test', 'Customer'],
  [5, 'Dinesh Jayasuriya', 'customer2@helpdesk.test', 'Customer'], [6, 'Chamari Dias', 'customer3@helpdesk.test', 'Customer'],
] as const).map(([id, name, email, role], i) => ({ id, name, email, role, active: true, createdAt: iso(now - (30 - i) * 24 * H) }))
const categories: Category[] = [
  { id: 1, name: 'Technical', defaultAgentId: 2, active: true }, { id: 2, name: 'Billing', defaultAgentId: 3, active: true },
  { id: 3, name: 'Account', defaultAgentId: 2, active: true }, { id: 4, name: 'General', defaultAgentId: null, active: true },
]
const priorities: Priority[] = [ // sample SLA hours, need stakeholder confirmation
  { id: 1, name: 'Low', responseHours: 24, resolutionHours: 120 }, { id: 2, name: 'Medium', responseHours: 8, resolutionHours: 72 },
  { id: 3, name: 'High', responseHours: 4, resolutionHours: 24 }, { id: 4, name: 'Urgent', responseHours: 1, resolutionHours: 8 },
]
const articles: Article[] = [
  { id: 1, title: 'How to reset your password', body: 'Use the “Forgot password” link on the login page.', categoryId: 3, published: true, createdAt: iso(now - 9 * 24 * H) },
  { id: 2, title: 'Understanding your invoice', body: 'Each invoice lists the plan, usage and tax.', categoryId: 2, published: true, createdAt: iso(now - 6 * 24 * H) },
  { id: 3, title: 'Troubleshooting login errors (draft)', body: 'Clear the cache, then try again.', categoryId: 1, published: false, createdAt: iso(now - 2 * 24 * H) },
]
// [title, status, category, priority, customer, agent|null, createdHoursAgo, dueInHours, resolvedHoursAgo|null]
type T = [string, Status, number, number, number, number | null, number, number, number | null]
const seed: T[] = [
  ['Cannot log in on mobile', 'Open', 1, 3, 4, null, 2, 22, null], ['Invoice shows wrong amount', 'In Progress', 2, 2, 5, 3, 30, 40, null],
  ['Change my account email', 'Resolved', 3, 1, 6, 2, 72, 40, 20], ['Page crashes on upload', 'In Progress', 1, 4, 4, 2, 20, -6, null],
  ['Need a copy of last receipt', 'Waiting for Customer', 2, 1, 5, 3, 48, 70, null], ['Question about plans', 'Closed', 4, 1, 6, 3, 120, 0, 90],
  ['Two-factor code not arriving', 'Open', 3, 3, 4, null, 5, 19, null], ['Export button greyed out', 'Open', 1, 2, 5, null, 1, 71, null],
  ['Refund request', 'In Progress', 2, 3, 6, 3, 40, -10, null], ['Slow dashboard', 'Resolved', 1, 2, 4, 2, 60, 12, 30],
]
const tickets = seed.map((t, i) => ({
  id: i + 1, ticketNumber: `TKT-${String(i + 1).padStart(4, '0')}`, title: t[0], status: t[1], categoryId: t[2], priorityId: t[3],
  customerId: t[4], agentId: t[5], createdAt: iso(now - t[6] * H), dueAt: t[7] === 0 ? null : iso(now + t[7] * H),
  resolvedAt: t[8] === null ? null : iso(now - t[8] * H),
}))

const wait = () => new Promise((r) => setTimeout(r, 250))
const fail = (status: number, message: string, errors: { field: string; message: string }[] = []): never => { throw new ApiError(message, status, errors) }
const isOpen = (s: Status) => s !== 'Resolved' && s !== 'Closed'

function visible(me: User) {
  return tickets.filter((t) => me.role === 'Admin' || (me.role === 'Agent' ? t.agentId === me.id : t.customerId === me.id))
}
function rows(me: User, p: URLSearchParams): ReportRow[] {
  const name = (id: number | null) => users.find((u) => u.id === id)?.name ?? null
  const n = (k: string) => Number(p.get(k))
  return visible(me)
    .filter((t) => (!p.get('status') || t.status === p.get('status')) && (!p.get('categoryId') || t.categoryId === n('categoryId'))
      && (!p.get('priorityId') || t.priorityId === n('priorityId')) && (!p.get('agentId') || t.agentId === n('agentId'))
      && (!p.get('from') || t.createdAt >= p.get('from')!) && (!p.get('to') || t.createdAt <= p.get('to')! + 'T23:59:59'))
    .map((t) => ({
      id: t.id, ticketNumber: t.ticketNumber, title: t.title, status: t.status,
      category: categories.find((c) => c.id === t.categoryId)!.name, priority: priorities.find((x) => x.id === t.priorityId)!.name,
      assignee: name(t.agentId), createdAt: t.createdAt, dueAt: t.dueAt, resolvedAt: t.resolvedAt,
      overdue: !!t.dueAt && Date.parse(t.dueAt) < Date.now() && isOpen(t.status),
    }))
}
function report(me: User, p: URLSearchParams): Report {
  const r = rows(me, p), done = r.filter((x) => x.resolvedAt)
  const avg = done.length ? done.reduce((a, x) => a + (Date.parse(x.resolvedAt!) - Date.parse(x.createdAt)), 0) / done.length / H : null
  return { rows: r, averageResolutionHours: avg }
}
function meFrom(token: string | null): User {
  return users.find((u) => token === `mock-${u.id}`) ?? fail(401, 'Please log in again.')
}

export async function mockRequest<T>(method: string, path: string, body: any, token: string | null): Promise<T> {
  await wait()
  const [p, q = ''] = path.split('?'), params = new URLSearchParams(q), id = Number(p.split('/')[3] ?? 0)
  if (p === '/api/auth/login') {
    const u = users.find((x) => x.email === String(body?.email).trim().toLowerCase())
    if (!u || body?.password !== 'Demo@1234' || !u.active) fail(401, 'Invalid email or password.')
    return { token: `mock-${u!.id}`, user: { id: u!.id, name: u!.name, role: u!.role } } as T
  }
  const me = meFrom(token)
  const adminOnly = () => { if (me.role !== 'Admin') fail(403, 'You don’t have permission to do this.') }
  const staffOnly = () => { if (me.role === 'Customer') fail(403, 'You don’t have permission to do this.') }
  const need = (o: Record<string, unknown>, keys: string[]) => {
    const errs = keys.filter((k) => !String(o?.[k] ?? '').trim()).map((k) => ({ field: k, message: `${k} is required` }))
    if (errs.length) fail(400, 'Some fields are not valid.', errs)
  }
  const dup = (field: string) => fail(409, 'That value is already in use.', [{ field, message: 'Already in use' }])

  if (p === '/api/dashboard/summary') {
    const mine = visible(me), byStatus = Object.fromEntries(STATUSES.map((s) => [s, mine.filter((t) => t.status === s).length])) as Record<Status, number>
    const sum: DashboardSummary = {
      byStatus, newToday: mine.filter((t) => Date.parse(t.createdAt) > now - 24 * H).length,
      unassigned: mine.filter((t) => t.agentId === null && isOpen(t.status)).length, overdue: rows(me, new URLSearchParams()).filter((r) => r.overdue).length,
    }
    return sum as T
  }
  if (p === '/api/reports/tickets') { staffOnly(); return report(me, params) as T }
  if (p === '/api/users') {
    adminOnly()
    if (method === 'GET') return users as T
    need(body, ['name', 'email', 'password', 'role'])
    if (users.some((u) => u.email === body.email.toLowerCase())) dup('email')
    const u: User = { id: users.length + 1, name: body.name, email: body.email.toLowerCase(), role: body.role, active: true, createdAt: iso(Date.now()) }
    users.push(u); return u as T
  }
  if (p.startsWith('/api/users/') && method === 'PATCH') {
    adminOnly(); const u = users.find((x) => x.id === id) ?? fail(404, 'User not found.')
    if (body.email && users.some((x) => x.id !== id && x.email === body.email.toLowerCase())) dup('email')
    Object.assign(u, body, body.email ? { email: body.email.toLowerCase() } : {}); return u as T
  }
  if (p === '/api/categories') {
    if (method === 'GET') return categories as T
    adminOnly(); need(body, ['name'])
    if (categories.some((c) => c.name.toLowerCase() === body.name.trim().toLowerCase())) dup('name')
    const c: Category = { id: categories.length + 1, name: body.name.trim(), defaultAgentId: body.defaultAgentId ?? null, active: true }
    categories.push(c); return c as T
  }
  if (p.startsWith('/api/categories/') && method === 'PATCH') {
    adminOnly(); const c = categories.find((x) => x.id === id) ?? fail(404, 'Category not found.')
    if (body.name && categories.some((x) => x.id !== id && x.name.toLowerCase() === body.name.trim().toLowerCase())) dup('name')
    Object.assign(c, body); return c as T
  }
  if (p === '/api/priorities') return priorities as T
  if (p === '/api/articles') {
    staffOnly()
    if (method === 'GET') { const s = (params.get('search') ?? '').toLowerCase(); return articles.filter((a) => !s || (a.title + a.body).toLowerCase().includes(s)) as T }
    need(body, ['title', 'body', 'categoryId'])
    const a: Article = { id: articles.length + 1, title: body.title, body: body.body, categoryId: Number(body.categoryId), published: !!body.published, createdAt: iso(Date.now()) }
    articles.push(a); return a as T
  }
  if (p.startsWith('/api/articles/') && method === 'PATCH') {
    staffOnly(); const a = articles.find((x) => x.id === id) ?? fail(404, 'Article not found.'); Object.assign(a, body); return a as T
  }
  return fail(404, 'Not found.')
}

// Mock export: a CSV (opens in Excel). The real backend returns real .xlsx / .pdf files.
export async function mockDownload(path: string, token: string | null): Promise<{ blob: Blob; filename: string }> {
  await wait()
  const me = meFrom(token), p = new URLSearchParams(path.split('?')[1] ?? '')
  if (me.role === 'Customer') fail(403, 'You don’t have permission to do this.')
  const head = ['Ticket', 'Title', 'Status', 'Category', 'Priority', 'Assignee', 'Created', 'Due']
  const csv = [head, ...report(me, p).rows.map((x) => [x.ticketNumber, x.title, x.status, x.category, x.priority, x.assignee ?? '', x.createdAt, x.dueAt ?? ''])]
    .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  return { blob: new Blob([csv], { type: 'text/csv' }), filename: `tickets-report-sample-${p.get('format')}.csv` }
}
