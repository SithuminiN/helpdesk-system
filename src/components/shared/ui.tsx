import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { STATUSES, type Status } from '../../types'

export const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '–')
export const statusClass = (s: Status) => 's' + STATUSES.indexOf(s)

export const StatusBadge = ({ status }: { status: Status }) => <span className={`badge ${statusClass(status)}`}>{status}</span>
export const OverdueBadge = () => <span className="badge overdue">Overdue</span>

export function StatCard({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: 'danger' }) {
  return <div className={`stat ${tone ?? ''}`}><span>{label}</span><strong>{value}</strong>{hint && <small>{hint}</small>}</div>
}

export function Async<T>({ s, children }: { s: { data: T | null; error: string | null; loading: boolean; reload: () => void }; children: (d: T) => ReactNode }) {
  if (s.error) return <div className="panel errbox" role="alert"><p>{s.error}</p><button className="btn ghost" onClick={s.reload}>Try again</button></div>
  if (s.data === null) return <p role="status" className="muted pad">Loading…</p>
  return <>{children(s.data)}</>
}

export function Empty({ title, text }: { title: string; text: string }) {
  return <div className="empty"><h3>{title}</h3><p>{text}</p></div>
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="field">{label}{children}{error && <span className="ferr" role="alert">{error}</span>}</label>
}

export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="modal" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="modalbody"><h2>{title}</h2>{open && children}</div>
    </dialog>
  )
}

type Toast = { text: string; kind: 'ok' | 'error' }
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<Toast | null>(null)
  const show = (text: string, kind: Toast['kind'] = 'ok') => { setT({ text, kind }); setTimeout(() => setT(null), 3500) }
  return <ToastCtx.Provider value={show}>{children}{t && <div className={`toast ${t.kind}`} role="status">{t.text}</div>}</ToastCtx.Provider>
}
