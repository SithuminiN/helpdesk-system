// TEMPORARY shell so Frontend 4 can run and test alone. Frontend 1's real layout, login and
// auth provider replace everything in this folder. Do not merge this folder into development.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { NavLink, Navigate, Outlet } from 'react-router-dom'
import { AuthContext, useAuth, type AuthUser } from '../auth/AuthContext'
import { request, setAuthToken, setUnauthorizedHandler, USE_MOCK } from '../api/client'
import { frontend4Nav } from '../routes/frontend4Routes'

type Session = { user: AuthUser; token: string } | null
const Dev = createContext<{ s: Session; set: (s: Session) => void }>({ s: null, set: () => {} })

export function DevAuthProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Session>(() => { try { return JSON.parse(sessionStorage.getItem('dev-session') ?? 'null') } catch { return null } })
  const set = (x: Session) => { setS(x); setAuthToken(x?.token ?? null); x ? sessionStorage.setItem('dev-session', JSON.stringify(x)) : sessionStorage.removeItem('dev-session') }
  useEffect(() => { setAuthToken(s?.token ?? null); setUnauthorizedHandler(() => set(null)) }, []) // eslint-disable-line
  return <Dev.Provider value={{ s, set }}><AuthContext.Provider value={{ user: s?.user ?? null, token: s?.token ?? null }}>{children}</AuthContext.Provider></Dev.Provider>
}

export function DevLogin() {
  const { s, set } = useContext(Dev)
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState('')
  if (s) return <Navigate to="/dashboard" replace />
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    try { const r = await request<{ token: string; user: AuthUser }>('POST', '/api/auth/login', { email, password: pw }); set({ user: r.user, token: r.token }) }
    catch (x) { setErr(x instanceof Error ? x.message : 'Login failed.') }
  }
  return (
    <div className="devlogin"><form className="panel" onSubmit={submit}>
      <h1>HelpDesk Pro</h1><p className="muted">Development login (replaced by Frontend 1’s login screen).</p>
      <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="field">Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      {err && <p className="ferr" role="alert">{err}</p>}
      <button className="btn">Log in</button>
      {USE_MOCK && <div className="demo"><p className="muted">Sample data mode. Password for all: Demo@1234</p>
        {[['Admin', 'admin@helpdesk.test'], ['Agent', 'agent1@helpdesk.test'], ['Customer', 'customer1@helpdesk.test']].map(([r, em]) => <button key={r} type="button" className="chip" onClick={() => { setEmail(em); setPw('Demo@1234') }}>{r}</button>)}</div>}
    </form></div>
  )
}

export function DevLayout() {
  const { user } = useAuth(), { set } = useContext(Dev)
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="shell">
      <aside className="side"><div className="brand">HelpDesk<span>Pro</span></div>
        <nav aria-label="Main">{frontend4Nav.filter((n) => n.roles.includes(user.role)).map((n) => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}</nav></aside>
      <div className="main">
        <header className="top"><span className="devtag">{USE_MOCK ? 'Sample data' : 'Live API'}</span><div className="who"><strong>{user.name}</strong><small>{user.role}</small></div><button className="btn ghost" onClick={() => set(null)}>Log out</button></header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  )
}
