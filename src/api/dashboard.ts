import { request, download, qs } from './client'
import type { DashboardSummary, Report, ReportFilters } from '../types'

export const getSummary = () => request<DashboardSummary>('GET', '/api/dashboard/summary')
export const getReport = (f: ReportFilters) => request<Report>('GET', '/api/reports/tickets' + qs(f))
export const exportReport = (f: ReportFilters, format: 'xlsx' | 'pdf') =>
  download('/api/export/tickets' + qs({ ...f, format }), `tickets-report.${format}`)
