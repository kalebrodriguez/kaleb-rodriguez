import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/content'
import { children, emptyTrash, HOME, TRASH, type AppId } from './fs'
import { Icon } from './Icon'
import { activeId, iconOf, titleOf, useOs, type MenuItem } from './store'

function useClock() {
  const [now, set] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => set(new Date()), 5000); return () => clearInterval(t) }, [])
  return now
}
const time = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
export const goPlain = () => { location.hash = 'plain' }
const WS = ['One', 'Two', 'Three', 'Four']

/* ---------- Unix: menu bar on top, front panel below ---------- */

export function MenuBar() {
  const { s, go, openNode } = useOs()
  const now = useClock()
  const app = (label: string, a: AppId): MenuItem => ({ label, run: () => go({ t: 'open', app: a }) })
  const node = (label: string, id: string): MenuItem => ({ label, run: () => openNode(id) })
  const page = (label: string, arg: string): MenuItem => ({ label, run: () => go({ t: 'open', app: 'browser', arg }) })
  const menus: [string, () => MenuItem[]][] = [
    ['Kaleb', () => [page('About me', 'home'), page('What’s new', 'news'), app('Resume', 'resume'), app('Contact', 'mail'), app('Guestbook', 'guestbook'), { label: '', line: true }, { label: 'Switch to XP look', run: () => go({ t: 'look', look: 'xp' }) }, { label: 'Restart', run: () => go({ t: 'restart' }) }]],
    ['Work', () => [page('Research', 'research'), app('Posters', 'posters'), page('Projects', 'projects'), page('Experience', 'experience'), page('Leadership', 'leadership'), page('Awards', 'awards'), page('Skills', 'skills')]],
    ['Apps', () => [app('Terminal', 'terminal'), app('Text editor', 'editor'), app('Paint', 'paint'), app('Mines', 'mines'), app('Style manager', 'style'), node('Files', HOME)]],
    ['Windows', () => s.wins.length ? [...s.wins.map((w) => ({ label: titleOf(w, s.nodes, s.prefs.look), checked: w.id === activeId(s), run: () => go({ t: 'focus', id: w.id }) })), { label: '', line: true }, { label: 'Minimize all', run: () => go({ t: 'hideAll' }) }] : [{ label: 'No open windows', disabled: true }]],
  ]
  return (
    <nav className="menubar" aria-label="Main menu">
      {menus.map(([name, items]) => (
        <button key={name} aria-haspopup="menu" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); go({ t: 'menu', menu: { x: r.left, y: r.bottom, items: items() } }) }}>{name}</button>
      ))}
      <span className="grow" />
      <button onClick={goPlain}>Plain view</button>
      <time>{time(now)}</time>
    </nav>
  )
}

function Dial({ now }: { now: Date }) {
  const m = now.getMinutes(), h = (now.getHours() % 12) + m / 60
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" role="img" aria-label={time(now)}>
      <circle cx="20" cy="20" r="18" fill="var(--panel)" stroke="var(--lo)" strokeWidth="2" />
      {[0, 90, 180, 270].map((a) => <path key={a} d="M20 4v4" stroke="#111" strokeWidth="2" transform={`rotate(${a} 20 20)`} />)}
      <path d="M20 21V10" stroke="#111" strokeWidth="3" transform={`rotate(${h * 30} 20 20)`} />
      <path d="M20 22V6" stroke="var(--active)" strokeWidth="2" transform={`rotate(${m * 6} 20 20)`} />
    </svg>
  )
}

export function FrontPanel() {
  const { s, go, openNode } = useOs()
  const now = useClock()
  const full = children(s.nodes, TRASH).length > 0
  const app = (a: AppId, label: string) => <button className="slot" title={label} aria-label={label} onClick={() => go({ t: 'open', app: a })}><Icon name={a} size={36} /></button>
  return (
    <>
      <div className="iconified">
        {s.wins.filter((w) => w.min && w.ws === s.ws).map((w) => (
          <button key={w.id} onClick={() => go({ t: 'focus', id: w.id })}><Icon name={iconOf(w)} size={30} /><span>{titleOf(w, s.nodes, s.prefs.look)}</span></button>
        ))}
      </div>
      <footer className="panel" aria-label="Front panel">
        <div className="slot dial"><Dial now={now} /></div>
        <button className="slot" title="Files" aria-label="Files" onClick={() => openNode(HOME)}><Icon name="folder" size={36} /></button>
        <button className="slot" title="About me" aria-label="About me" onClick={() => go({ t: 'open', app: 'browser', arg: 'home' })}><Icon name="browser" size={36} /></button>
        {app('mail', 'Contact')}
        <div className="workspaces" role="group" aria-label="Workspaces">
          {WS.map((n, i) => <button key={n} aria-pressed={s.ws === i} onClick={() => go({ t: 'ws', ws: i })}>{n}</button>)}
        </div>
        {app('terminal', 'Terminal')}
        {app('resume', 'Resume')}
        {app('style', 'Style manager')}
        <button className="slot" title="Trash" aria-label="Trash" data-drop={TRASH} onClick={() => openNode(TRASH)}
          onContextMenu={(e) => { e.preventDefault(); go({ t: 'menu', menu: { x: e.clientX, y: e.clientY, up: true, items: [{ label: 'Empty trash', disabled: !full, run: () => go({ t: 'nodes', fn: emptyTrash }) }] } }) }}>
          <Icon name={full ? 'trashFull' : 'trash'} size={36} />
        </button>
      </footer>
    </>
  )
}

/* ---------- XP: taskbar and start menu ---------- */

export function Taskbar() {
  const { s, go, openNode } = useOs()
  const now = useClock()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', away, true)
    addEventListener('keydown', key)
    return () => { removeEventListener('pointerdown', away, true); removeEventListener('keydown', key) }
  }, [open])

  const pick = (fn: () => void) => () => { setOpen(false); fn() }
  const app = (a: AppId, label: string, note?: string) => (
    <button onClick={pick(() => go({ t: 'open', app: a, arg: a === 'browser' ? 'home' : undefined }))}><Icon name={a} size={30} /><span><b>{label}</b>{note && <small>{note}</small>}</span></button>
  )
  const place = (id: string, label: string, icon: Parameters<typeof Icon>[0]['name']) => (
    <button onClick={pick(() => openNode(id))}><Icon name={icon} size={22} /><span><b>{label}</b></span></button>
  )
  const active = activeId(s)

  return (
    <div ref={ref}>
      {open && (
        <div className="start" role="dialog" aria-label="Start menu">
          <header><img src={profile.photo.src} alt="" width="44" height="44" />{profile.name}</header>
          <div className="cols">
            <div className="left">
              {app('browser', 'About me', 'Neuroscape')}
              {app('mail', 'Contact', 'Send me an email')}
              <hr />
              {app('resume', 'Resume')}
              {app('posters', 'Posters')}
              {app('guestbook', 'Guestbook')}
              {app('terminal', 'Terminal')}
              {app('editor', 'Text editor')}
              {app('paint', 'Paint')}
              {app('mines', 'Mines')}
            </div>
            <div className="right">
              {place('d-research', 'Research', 'folder')}
              {place('d-projects', 'Projects', 'folder')}
              {place('d-experience', 'Experience', 'folder')}
              {place('d-leadership', 'Leadership', 'folder')}
              {place('awards', 'Awards', 'page')}
              <hr />
              {place(HOME, 'Files', 'computer')}
              <button onClick={pick(() => go({ t: 'open', app: 'style' }))}><Icon name="style" size={22} /><span><b>Style manager</b></span></button>
              <button onClick={pick(goPlain)}><Icon name="text" size={22} /><span><b>Plain view</b></span></button>
            </div>
          </div>
          <footer>
            <button onClick={pick(() => go({ t: 'look', look: 'unix' }))}>Switch to Unix look</button>
            <button onClick={pick(() => go({ t: 'restart' }))}>Restart</button>
          </footer>
        </div>
      )}
      <footer className="taskbar" aria-label="Taskbar">
        <button className="startbtn" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M10 10L3 3M10 10l7-6M10 10L2 13M10 10l7 5M10 10l-2 8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /><circle cx="10" cy="10" r="4" fill="#ffd968" /></svg>
          start
        </button>
        <div className="tasks">
          {s.wins.map((w) => (
            <button key={w.id} aria-pressed={active === w.id} title={titleOf(w, s.nodes, s.prefs.look)} onClick={() => go({ t: 'toggle', id: w.id })}><Icon name={iconOf(w)} size={16} /><span>{titleOf(w, s.nodes, s.prefs.look)}</span></button>
          ))}
        </div>
        <div className="tray"><button onClick={goPlain}>Plain view</button><time>{time(now)}</time></div>
      </footer>
    </div>
  )
}
