import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { createUser, listUsers, updateUser } from '../api/users'
import { ApiError } from '../api/client'
import { useFetch, msg } from '../hooks/useFetch'
import { Async, Field, Modal, fmt, useToast } from '../components/shared/ui'
import type { Role, User } from '../types'

const ROLES: Role[] = ['Customer', 'Agent', 'Admin']

function UserForm({ user, onDone }: { user: User | null; onDone: () => void }) {
  const toast = useToast()
  const [f, setF] = useState({ name: user?.name ?? '', email: user?.email ?? '', password: '', role: (user?.role ?? 'Agent') as Role })
  const [errs, setErrs] = useState<Record<string, string>>({}), [top, setTop] = useState(''), [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v: Record<string, string> = {}
    if (!f.name.trim()) v.name = 'Enter the user’s full name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) v.email = 'Enter a valid email address.'
    if (!user && f.password.length < 8) v.password = 'Use at least 8 characters.'
    setErrs(v); setTop('')
    if (Object.keys(v).length) return
    setBusy(true)
    try {
      if (user) await updateUser(user.id, { name: f.name.trim(), email: f.email.trim(), role: f.role })
      else await createUser({ ...f, name: f.name.trim(), email: f.email.trim() })
      toast(user ? 'User updated' : 'User added'); onDone()
    } catch (err) {
      setTop(msg(err))
      if (err instanceof ApiError) setErrs(Object.fromEntries(err.errors.map((x) => [x.field, x.message])))
    } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Full name" error={errs.name}><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Email" error={errs.email}><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
      {!user && <Field label="Temporary password" error={errs.password}><input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></Field>}
      <Field label="Role"><select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
      {top && <p className="ferr" role="alert">{top}</p>}
      <div className="actions end"><button type="button" className="btn ghost" onClick={onDone}>Cancel</button><button className="btn" disabled={busy}>{busy ? 'Saving…' : user ? 'Save changes' : 'Add user'}</button></div>
    </form>
  )
}

export default function UsersPage() {
  const { user: me } = useAuth(), toast = useToast()
  const s = useFetch(listUsers, [])
  const [edit, setEdit] = useState<User | 'new' | null>(null)
  const toggle = async (u: User) => {
    try { await updateUser(u.id, { active: !u.active }); toast(u.active ? `${u.name} deactivated` : `${u.name} activated`); s.reload() } catch (e) { toast(msg(e), 'error') }
  }
  return (
    <>
      <div className="between"><h1>Users</h1><button className="btn" onClick={() => setEdit('new')}>Add user</button></div>
      <p className="muted lead">Users are never deleted. Deactivate an account to stop it from logging in.</p>
      <Async s={s}>{(list) => (
        <section className="panel"><div className="scroll"><table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Added</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>{list.map((u) => (
            <tr key={u.id} className={u.active ? '' : 'off'}>
              <td>{u.name}{u.id === me?.id && <small className="muted"> (you)</small>}</td><td>{u.email}</td><td>{u.role}</td>
              <td><span className={`badge ${u.active ? 's3' : 's4'}`}>{u.active ? 'Active' : 'Inactive'}</span></td><td>{fmt(u.createdAt)}</td>
              <td className="actions"><button className="link" onClick={() => setEdit(u)}>Edit</button>
                <button className="link" disabled={u.id === me?.id} title={u.id === me?.id ? 'You can’t deactivate your own account' : ''} onClick={() => toggle(u)}>{u.active ? 'Deactivate' : 'Activate'}</button></td>
            </tr>))}</tbody>
        </table></div></section>)}</Async>
      <Modal title={edit === 'new' ? 'Add user' : 'Edit user'} open={edit !== null} onClose={() => setEdit(null)}>
        <UserForm user={edit === 'new' || edit === null ? null : edit} onDone={() => { setEdit(null); s.reload() }} />
      </Modal>
    </>
  )
}
