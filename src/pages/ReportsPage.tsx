import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { exportReport, getReport } from '../api/dashboard'
import { listCategories, listPriorities } from '../api/categories'
import { listUsers } from '../api/users'
import { useFetch, msg } from '../hooks/useFetch'
import { Async, Empty, OverdueBadge, StatusBadge, fmt, useToast } from '../components/shared/ui'
import { STATUSES, type ReportFilters } from '../types'

export default function ReportsPage() {
  const { user } = useAuth(), toast = useToast(), admin = user?.role === 'Admin'
  const [draft, setDraft] = useState<ReportFilters>({}), [applied, setApplied] = useState<ReportFilters>({})
  const [busy, setBusy] = useState<string | null>(null), [dateErr, setDateErr] = useState('')
  const cats = useFetch(listCategories, []), pris = useFetch(listPriorities, [])
  const agents = useFetch(() => (admin ? listUsers() : Promise.resolve([])), [admin])
  const rep = useFetch(() => getReport(applied), [JSON.stringify(applied)])
  const set = (k: keyof ReportFilters) => (e: { target: { value: string } }) => setDraft({ ...draft, [k]: e.target.value })

  const apply = (e: React.FormEvent) => {
    e.preventDefault()
    if (draft.from && draft.to && draft.from > draft.to) return setDateErr('“From” must be on or before “To”.')
    setDateErr(''); setApplied(draft)
  }
  const doExport = async (f: 'xlsx' | 'pdf') => {
    setBusy(f)
    try { await exportReport(applied, f); toast('Report downloaded') } catch (e) { toast(msg(e), 'error') } finally { setBusy(null) }
  }

  return (
    <>
      <h1>Reports</h1>
      <form className="filters" onSubmit={apply}>
        <label className="field">From<input type="date" value={draft.from ?? ''} onChange={set('from')} /></label>
        <label className="field">To<input type="date" value={draft.to ?? ''} onChange={set('to')} /></label>
        <label className="field">Status<select value={draft.status ?? ''} onChange={set('status')}><option value="">All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="field">Category<select value={draft.categoryId ?? ''} onChange={set('categoryId')}><option value="">All</option>{cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="field">Priority<select value={draft.priorityId ?? ''} onChange={set('priorityId')}><option value="">All</option>{pris.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        {admin && <label className="field">Agent<select value={draft.agentId ?? ''} onChange={set('agentId')}><option value="">All</option>{agents.data?.filter((u) => u.role === 'Agent').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>}
        <button className="btn">Apply filters</button>
        <button type="button" className="btn ghost" onClick={() => { setDraft({}); setApplied({}); setDateErr('') }}>Clear</button>
      </form>
      {dateErr && <p className="ferr" role="alert">{dateErr}</p>}
      <Async s={rep}>{(r) => (
        <section className="panel">
          <div className="between">
            <p><b>{r.rows.length}</b> {r.rows.length === 1 ? 'ticket' : 'tickets'} · Average resolution time: <b>{r.averageResolutionHours === null ? '–' : `${r.averageResolutionHours.toFixed(1)} h`}</b></p>
            <div className="actions">
              <button className="btn ghost" disabled={!!busy || r.rows.length === 0} onClick={() => doExport('pdf')}>{busy === 'pdf' ? 'Preparing…' : 'Export PDF'}</button>
              <button className="btn" disabled={!!busy || r.rows.length === 0} onClick={() => doExport('xlsx')}>{busy === 'xlsx' ? 'Preparing…' : 'Export Excel'}</button>
            </div>
          </div>
          {r.rows.length === 0 ? <Empty title="No tickets match these filters" text="Widen the date range or clear a filter to see more tickets." /> : (
            <div className="scroll"><table>
              <thead><tr><th>Ticket</th><th>Status</th><th>Category</th><th>Priority</th><th>Assignee</th><th>Created</th><th>Due</th></tr></thead>
              <tbody>{r.rows.map((x) => (
                <tr key={x.id} className={x.overdue ? 'late' : ''}>
                  <td><b>{x.ticketNumber}</b><small className="muted block">{x.title}</small></td><td><StatusBadge status={x.status} /></td>
                  <td>{x.category}</td><td>{x.priority}</td><td>{x.assignee ?? <span className="muted">Unassigned</span>}</td>
                  <td>{fmt(x.createdAt)}</td><td>{fmt(x.dueAt)} {x.overdue && <OverdueBadge />}</td>
                </tr>))}</tbody>
            </table></div>)}
        </section>
      )}</Async>
    </>
  )
}
