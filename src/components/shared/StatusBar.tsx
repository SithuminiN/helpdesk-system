import { STATUSES, type Status } from '../../types'
import { statusClass } from './ui'

// One stacked bar that shows how all tickets are spread across statuses.
export default function StatusBar({ counts }: { counts: Record<Status, number> }) {
  const total = STATUSES.reduce((a, s) => a + counts[s], 0)
  if (total === 0) return <p className="muted">No tickets yet. Counts appear here once tickets are created.</p>
  return (
    <div>
      <div className="pipe" role="img" aria-label={STATUSES.map((s) => `${s}: ${counts[s]}`).join(', ')}>
        {STATUSES.filter((s) => counts[s] > 0).map((s) => <i key={s} className={statusClass(s)} style={{ flexGrow: counts[s] }} title={`${s}: ${counts[s]}`} />)}
      </div>
      <ul className="legend">{STATUSES.map((s) => <li key={s}><i className={statusClass(s)} /><span>{s}</span><b>{counts[s]}</b></li>)}</ul>
    </div>
  )
}
