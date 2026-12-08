import { listPriorities } from '../api/categories'
import { useFetch } from '../hooks/useFetch'
import { Async } from '../components/shared/ui'

export default function PrioritiesPage() {
  const s = useFetch(listPriorities, [])
  return (
    <>
      <h1>Priorities</h1>
      <p className="muted lead">Phase 1 has four fixed priority levels. SLA target hours are shown for reference.</p>
      <Async s={s}>{(list) => (
        <section className="panel"><table>
          <thead><tr><th>Priority</th><th>First response target</th><th>Resolution target</th></tr></thead>
          <tbody>{list.map((p) => <tr key={p.id}><td><b>{p.name}</b></td><td>{p.responseHours} hours</td><td>{p.resolutionHours} hours</td></tr>)}</tbody>
        </table></section>)}</Async>
    </>
  )
}
