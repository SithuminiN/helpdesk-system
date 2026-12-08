import { useState } from 'react'
import { createArticle, listArticles, updateArticle } from '../api/articles'
import { listCategories } from '../api/categories'
import { useFetch, msg } from '../hooks/useFetch'
import { Async, Empty, Field, Modal, fmt, useToast } from '../components/shared/ui'
import type { Article, Category } from '../types'

function ArticleForm({ a, cats, onDone }: { a: Article | null; cats: Category[]; onDone: () => void }) {
  const toast = useToast()
  const [f, setF] = useState({ title: a?.title ?? '', body: a?.body ?? '', categoryId: String(a?.categoryId ?? cats[0]?.id ?? ''), published: a?.published ?? false })
  const [errs, setErrs] = useState<Record<string, string>>({}), [top, setTop] = useState(''), [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v: Record<string, string> = {}
    if (f.title.trim().length < 5 || f.title.trim().length > 150) v.title = 'Title must be 5 to 150 characters.'
    if (!f.body.trim()) v.body = 'Write the article text.'
    if (!f.categoryId) v.categoryId = 'Choose a category.'
    setErrs(v); setTop('')
    if (Object.keys(v).length) return
    setBusy(true)
    const body = { title: f.title.trim(), body: f.body.trim(), categoryId: Number(f.categoryId), published: f.published }
    try { if (a) await updateArticle(a.id, body); else await createArticle(body); toast(a ? 'Article saved' : 'Article created'); onDone() }
    catch (x) { setTop(msg(x)) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Title" error={errs.title}><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Category" error={errs.categoryId}><select value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Article text" error={errs.body}><textarea rows={6} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
      <label className="check"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} />Published (visible to customers)</label>
      {top && <p className="ferr" role="alert">{top}</p>}
      <div className="actions end"><button type="button" className="btn ghost" onClick={onDone}>Cancel</button><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save article'}</button></div>
    </form>
  )
}

export default function ArticlesAdminPage() {
  const toast = useToast()
  const [q, setQ] = useState(''), [applied, setApplied] = useState('')
  const s = useFetch(() => listArticles(applied), [applied]), cats = useFetch(listCategories, [])
  const [edit, setEdit] = useState<Article | 'new' | null>(null)
  const catName = (id: number) => cats.data?.find((c) => c.id === id)?.name ?? '–'
  const toggle = async (a: Article) => {
    try { await updateArticle(a.id, { published: !a.published }); toast(a.published ? 'Article unpublished' : 'Article published'); s.reload() } catch (e) { toast(msg(e), 'error') }
  }
  return (
    <>
      <div className="between"><h1>Knowledge base</h1><button className="btn" disabled={!cats.data} onClick={() => setEdit('new')}>New article</button></div>
      <form className="searchrow" onSubmit={(e) => { e.preventDefault(); setApplied(q.trim()) }}>
        <input type="search" aria-label="Search articles" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn ghost">Search</button>
      </form>
      <Async s={s}>{(list) => list.length === 0 ? <Empty title={applied ? 'No articles match your search' : 'No articles yet'} text={applied ? 'Try a different word.' : 'Create the first article to help customers solve common problems.'} /> : (
        <section className="panel"><div className="scroll"><table>
          <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Created</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>{list.map((a) => (
            <tr key={a.id}><td>{a.title}</td><td>{catName(a.categoryId)}</td>
              <td><span className={`badge ${a.published ? 's3' : 's4'}`}>{a.published ? 'Published' : 'Draft'}</span></td><td>{fmt(a.createdAt)}</td>
              <td className="actions"><button className="link" onClick={() => setEdit(a)}>Edit</button><button className="link" onClick={() => toggle(a)}>{a.published ? 'Unpublish' : 'Publish'}</button></td></tr>))}</tbody>
        </table></div></section>)}</Async>
      <Modal title={edit === 'new' ? 'New article' : 'Edit article'} open={edit !== null} onClose={() => setEdit(null)}>
        <ArticleForm a={edit === 'new' || edit === null ? null : edit} cats={(cats.data ?? []).filter((c) => c.active)} onDone={() => { setEdit(null); s.reload() }} />
      </Modal>
    </>
  )
}
