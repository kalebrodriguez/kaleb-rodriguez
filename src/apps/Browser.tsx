import { useRef, useState, type FormEvent } from 'react'
import { getPage, normalizePath } from '../os/pages'
import { useOs, type Win } from '../os/store'
import { PageView } from './PageView'

const SITE = 'kaleb-rodriguez.tech/'
const SHORTCUTS: [string, string][] = [['home', 'About'], ['research', 'Research'], ['projects', 'Projects'], ['experience', 'Experience'], ['leadership', 'Leadership'], ['awards', 'Awards'], ['news', 'What’s new']]

export function Browser({ win }: { win: Win }) {
  const { go } = useOs()
  const [hist, setHist] = useState({ stack: [win.arg ?? 'home'], at: 0 })
  const [draft, setDraft] = useState<string | null>(null)
  const view = useRef<HTMLDivElement>(null)
  const path = hist.stack[hist.at]
  const page = getPage(path)

  const show = (stack: string[], at: number) => {
    setHist({ stack, at })
    setDraft(null)
    go({ t: 'win', id: win.id, patch: { arg: stack[at] } })
    view.current?.scrollTo(0, 0)
  }
  const visit = (to: string) => { if (to !== path) show([...hist.stack.slice(0, hist.at + 1), to], hist.at + 1) }
  function submit(e: FormEvent) {
    e.preventDefault()
    const raw = (draft ?? '').trim()
    if (/^https?:\/\//i.test(raw) && !/kaleb-rodriguez\.tech/i.test(raw)) { window.open(raw, '_blank', 'noreferrer'); setDraft(null) }
    else visit(normalizePath(raw))
  }

  return (
    <div className="browser">
      <form className="toolbar" onSubmit={submit}>
        <button type="button" className="btn nav-back" disabled={hist.at === 0} onClick={() => show(hist.stack, hist.at - 1)}>Back</button>
        <button type="button" className="btn nav-fwd" disabled={hist.at === hist.stack.length - 1} onClick={() => show(hist.stack, hist.at + 1)}>Forward</button>
        <label className="address"><span>Location</span>
          <input spellCheck={false} autoCapitalize="off" value={draft ?? SITE + (path === 'home' ? '' : path)} onChange={(e) => setDraft(e.target.value)} onFocus={(e) => e.target.select()} />
        </label>
      </form>
      <nav className="shortcuts" aria-label="Site pages">
        {SHORTCUTS.map(([p, l]) => <button key={p} aria-current={path === p || path.startsWith(`${p}/`) ? 'page' : undefined} onClick={() => visit(p)}>{l}</button>)}
      </nav>
      <div className="view" ref={view} tabIndex={0} role="region" aria-label="Page">
        {page ? <PageView page={page} go={visit} openPoster={(id) => go({ t: 'open', app: 'posters', arg: id })} /> : (
          <article className="page"><h1>Page not found</h1><p>There is nothing at “{path}”. Try <a href="#home" onClick={(e) => { e.preventDefault(); visit('home') }}>the start page</a>.</p></article>
        )}
      </div>
    </div>
  )
}
