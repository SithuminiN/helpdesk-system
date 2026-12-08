// Response shapes follow the API contract. Where the contract does not spell out a shape
// (dashboard summary, report rows), this is the ASSUMED shape: confirm with Backend 3.
export type Role = 'Customer' | 'Agent' | 'Admin'
export const STATUSES = ['Open', 'In Progress', 'Waiting for Customer', 'Resolved', 'Closed'] as const
export type Status = (typeof STATUSES)[number]

export interface User { id: number; name: string; email: string; role: Role; active: boolean; createdAt: string }
export interface Category { id: number; name: string; defaultAgentId: number | null; active: boolean }
export interface Priority { id: number; name: string; responseHours: number; resolutionHours: number }
export interface Article { id: number; title: string; body: string; categoryId: number; published: boolean; createdAt: string }

export interface DashboardSummary { byStatus: Record<Status, number>; newToday: number; unassigned: number; overdue: number }
export interface ReportRow {
  id: number; ticketNumber: string; title: string; status: Status; category: string; priority: string
  assignee: string | null; createdAt: string; dueAt: string | null; resolvedAt: string | null; overdue: boolean
}
export interface Report { rows: ReportRow[]; averageResolutionHours: number | null }
export interface ReportFilters { from?: string; to?: string; status?: string; categoryId?: string; priorityId?: string; agentId?: string }
