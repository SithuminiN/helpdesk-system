import { useAuth } from '../auth/AuthContext'
import { getReport, getSummary } from '../api/dashboard'
import { useFetch } from '../hooks/useFetch'
import { Async, OverdueBadge, StatCard, StatusBadge, fmt } from '../components/shared/ui'
import StatusBar from '../components/shared/StatusBar'

const OPEN = ['Open', 'In Progress', 'Waiting for Customer']

export default function DashboardPage() {
  const { user } = useAuth()
  const staff = user?.role !== 'Customer'
  const sum = useFetch(getSummary, [user?.id])
  const rep = useFetch(() => (staff ? getReport({}) : Promise.resolve(null)), [user?.id])

  return (
    <>
      <h1>Dashboard</h1>
      <p className="muted lead">{user?.role === 'Admin' ? 'All tickets across the helpdesk.' : user?.role === 'Agent' ? 'Tickets assigned to you.' : 'A summary of your tickets.'}</p>
      <Async s={sum}>{(d) => (
        <>
          <section className="panel"><h2>Tickets by status</h2><StatusBar counts={d.byStatus} /></section>
          <div className="stats">
            <StatCard label="New today" value={d.newToday} />
            {staff && <StatCard label="Unassigned" value={d.unassigned} />}
            {staff && <StatCard label="Overdue" value={d.overdue} tone={d.overdue > 0 ? 'danger' : undefined} />}
            {staff && rep.data && <StatCard label="Average resolution time" value={rep.data.averageResolutionHours === null ? '–' : `${rep.data.averageResolutionHours.toFixed(1)} h`} hint={rep.data.averageResolutionHours === null ? 'No resolved tickets yet' : 'From creation to Resolved'} />}
          </div>
        </>
      )}</Async>
      {staff && <Async s={rep}>{(r) => {
        if (!r) return null
        const open = r.rows.filter((x) => OPEN.includes(x.status))
        const load = Object.entries(open.reduce<Record<string, number>>((a, x) => ({ ...a, [x.assignee ?? 'Unassigned']: (a[x.assignee ?? 'Unassigned'] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])
        const max = Math.max(1, ...load.map((l) => l[1]))
        const late = r.rows.filter((x) => x.overdue).slice(0, 5)
        return (
          <div className="grid2">
            <section className="panel"><h2>{user?.role === 'Admin' ? 'Agent workload' : 'Your open tickets'}</h2>
              {load.length === 0 ? <p className="muted">No open tickets right now.</p> : load.map(([n, c]) => (
                <div className="hrow" key={n}><span>{n}</span><div><i style={{ width: (c / max) * 100 + '%' }} /></div><b>{c}</b></div>))}
            </section>
            <section className="panel"><h2>Overdue tickets</h2>
              {late.length === 0 ? <p className="muted">Nothing is overdue.</p> : (
                <table><tbody>{late.map((x) => <tr key={x.id}><td><b>{x.ticketNumber}</b><small className="muted block">{x.title}</small></td><td><StatusBadge status={x.status} /></td><td><OverdueBadge /><small className="muted block">Due {fmt(x.dueAt)}</small></td></tr>)}</tbody></table>)}
            </section>
          </div>
        )
      }}</Async>}
    </>
  )
}
