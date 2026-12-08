import { useState } from 'react'
import { createCategory, listCategories, updateCategory } from '../api/categories'
import { listUsers } from '../api/users'
import { ApiError } from '../api/client'
import { useFetch, msg } from '../hooks/useFetch'
import { Async, Field, Modal, useToast } from '../components/shared/ui'
import type { Category, User } from '../types'

function CategoryForm({ cat, agents, onDone }: { cat: Category | null; agents: User[]; onDone: () => void }) {
  const toast = useToast()
  const [name, setName] = useState(cat?.name ?? ''), [agent, setAgent] = useState(String(cat?.defaultAgentId ?? ''))
  const [err, setErr] = useState(''), [top, setTop] = useState(''), [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setTop('')
    if (name.trim().length < 2) return setErr('Enter a category name (at least 2 characters).')
    setErr(''); setBusy(true)
    const body = { name: name.trim(), defaultAgentId: agent ? Number(agent) : null }
    try { if (cat) await updateCategory(cat.id, body); else await createCategory(body); toast(cat ? 'Category updated' : 'Category added'); onDone() }
    catch (x) { setTop(msg(x)); if (x instanceof ApiError && x.errors[0]) setErr(x.errors[0].message) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Name" error={err}><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Default agent"><select value={agent} onChange={(e) => setAgent(e.target.value)}><option value="">None</option>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
      {top && <p className="ferr" role="alert">{top}</p>}
      <div className="actions end"><button type="button" className="btn ghost" onClick={onDone}>Cancel</button><button className="btn" disabled={busy}>{busy ? 'Saving…' : cat ? 'Save changes' : 'Add category'}</button></div>
    </form>
  )
}

export default function CategoriesPage() {
  const toast = useToast()
  const s = useFetch(listCategories, []), users = useFetch(listUsers, [])
  const [edit, setEdit] = useState<Category | 'new' | null>(null)
  const agents = (users.data ?? []).filter((u) => u.role === 'Agent' && u.active)
  const agentName = (id: number | null) => users.data?.find((u) => u.id === id)?.name ?? '–'
  const toggle = async (c: Category) => {
    try { await updateCategory(c.id, { active: !c.active }); toast(c.active ? `${c.name} deactivated` : `${c.name} activated`); s.reload() } catch (e) { toast(msg(e), 'error') }
  }
  return (
    <>
      <div className="between"><h1>Categories</h1><button className="btn" onClick={() => setEdit('new')}>Add category</button></div>
      <p className="muted lead">Active categories appear in the new-ticket form.</p>
      <Async s={s}>{(list) => (
        <section className="panel"><table>
          <thead><tr><th>Name</th><th>Default agent</th><th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>{list.map((c) => (
            <tr key={c.id} className={c.active ? '' : 'off'}><td>{c.name}</td><td>{agentName(c.defaultAgentId)}</td>
              <td><span className={`badge ${c.active ? 's3' : 's4'}`}>{c.active ? 'Active' : 'Inactive'}</span></td>
              <td className="actions"><button className="link" onClick={() => setEdit(c)}>Edit</button><button className="link" onClick={() => toggle(c)}>{c.active ? 'Deactivate' : 'Activate'}</button></td></tr>))}</tbody>
        </table></section>)}</Async>
      <Modal title={edit === 'new' ? 'Add category' : 'Edit category'} open={edit !== null} onClose={() => setEdit(null)}>
        <CategoryForm cat={edit === 'new' || edit === null ? null : edit} agents={agents} onDone={() => { setEdit(null); s.reload() }} />
      </Modal>
    </>
  )
}
