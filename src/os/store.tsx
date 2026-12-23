/* eslint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { applyOverlay, baseNodes, diff, HOME, labelOf, TRASH, type AppId, type Nodes } from './fs'
import { getPage } from './pages'
import type { Look } from './shell'

export type Win = {
  id: number
  app: AppId
  /** What the window shows: a page path, folder id, or file id. */
  arg?: string
  x: number; y: number; w: number; h: number; z: number
  min: boolean
  max: boolean
  ws: number
}
export type MenuItem = { label: string; run?: () => void; disabled?: boolean; line?: boolean; checked?: boolean }
export type Menu = { x: number; y: number; items: MenuItem[]; up?: boolean }

export type Prefs = { look: Look; palette: Record<Look, string>; wallpaper: Record<Look, string>; positions: Record<Look, Record<string, { x: number; y: number }>> }
export type State = { prefs: Prefs; nodes: Nodes; wins: Win[]; next: number; top: number; ws: number; menu: Menu | null; renaming: string | null; boot: number }

export type Action =
  | { t: 'open'; app: AppId; arg?: string }
  | { t: 'win'; id: number; patch: Partial<Win> }
  | { t: 'focus' | 'close' | 'min'; id: number }
  | { t: 'toggle'; id: number }
  | { t: 'ws'; ws: number }
  | { t: 'nodes'; fn: (n: Nodes) => Nodes }
  | { t: 'menu'; menu: Menu | null }
  | { t: 'rename'; id: string | null }
  | { t: 'look'; look: Look }
  | { t: 'style'; key: 'palette' | 'wallpaper'; value: string }
  | { t: 'place'; id: string; x: number; y: number }
  | { t: 'arrange' | 'reset' | 'restart' | 'hideAll' }

const SIZE: Record<AppId, [number, number]> = {
  browser: [680, 540], files: [560, 380], terminal: [620, 360], editor: [460, 360], paint: [560, 470],
  mines: [268, 372], mail: [440, 400], style: [440, 500], resume: [720, 600], posters: [860, 640], guestbook: [440, 460],
}

export const isPhone = () => window.innerWidth < 720
export const insets = (look: Look) => (look === 'unix' ? { top: 27, bottom: isPhone() ? 54 : 82 } : { top: 0, bottom: isPhone() ? 40 : 32 })

const topWin = (s: State) =>
  s.wins.filter((w) => !w.min && (s.prefs.look === 'xp' || w.ws === s.ws)).reduce<Win | undefined>((a, w) => (!a || w.z > a.z ? w : a), undefined)
export const activeId = (s: State) => topWin(s)?.id

function reducer(s: State, a: Action): State {
  const patch = (id: number, p: Partial<Win>, extra: Partial<State> = {}): State =>
    ({ ...s, ...extra, wins: s.wins.map((w) => (w.id === id ? { ...w, ...p } : w)) })
  const raise = (id: number): State => {
    const w = s.wins.find((x) => x.id === id)
    if (!w) return s
    if (w.z === s.top && !w.min && w.ws === s.ws) return s
    return patch(id, { z: s.top + 1, min: false }, { top: s.top + 1, ws: w.ws })
  }
  switch (a.t) {
    case 'open': {
      const same = s.wins.find((w) => w.app === a.app && w.arg === a.arg && a.app !== 'terminal')
      if (same) return raise(same.id)
      const box = insets(s.prefs.look)
      const vw = window.innerWidth, vh = window.innerHeight - box.top - box.bottom
      const w = Math.min(SIZE[a.app][0], vw - 16), h = Math.min(SIZE[a.app][1], vh - 12)
      const step = (s.next % 7) * 26
      const x = Math.max(8, Math.min((s.prefs.look === 'xp' ? 130 : 40) + step, vw - w - 8))
      const y = box.top + Math.max(6, Math.min(14 + step, vh - h - 6))
      return { ...s, next: s.next + 1, top: s.top + 1, wins: [...s.wins, { id: s.next, app: a.app, arg: a.arg, x, y, w, h, z: s.top + 1, min: false, max: false, ws: s.ws }] }
    }
    case 'win': return patch(a.id, a.patch)
    case 'focus': return raise(a.id)
    case 'close': return { ...s, wins: s.wins.filter((w) => w.id !== a.id) }
    case 'min': return patch(a.id, { min: true })
    case 'toggle': return activeId(s) === a.id ? patch(a.id, { min: true }) : raise(a.id)
    case 'hideAll': return { ...s, wins: s.wins.map((w) => ({ ...w, min: true })) }
    case 'ws': return { ...s, ws: a.ws }
    case 'nodes': return { ...s, nodes: a.fn(s.nodes) }
    case 'menu': return { ...s, menu: a.menu }
    case 'rename': return { ...s, renaming: a.id }
    case 'look': return { ...s, prefs: { ...s.prefs, look: a.look }, menu: null }
    case 'style': return { ...s, prefs: { ...s.prefs, [a.key]: { ...s.prefs[a.key], [s.prefs.look]: a.value } } }
    case 'place': {
      const l = s.prefs.look
      return { ...s, prefs: { ...s.prefs, positions: { ...s.prefs.positions, [l]: { ...s.prefs.positions[l], [a.id]: { x: a.x, y: a.y } } } } }
    }
    case 'arrange': return { ...s, prefs: { ...s.prefs, positions: { ...s.prefs.positions, [s.prefs.look]: {} } } }
    case 'reset': return { ...s, nodes: baseNodes, prefs: { ...s.prefs, positions: { unix: {}, xp: {} } } }
    case 'restart': return { ...s, menu: null, boot: s.boot + 1 }
  }
}

const KEY = 'kaleb-desktop-v1'
const defaults: Prefs = { look: 'xp', palette: { unix: 'bay', xp: 'blue' }, wallpaper: { unix: 'neurons', xp: 'day' }, positions: { unix: {}, xp: {} } }

function init(): State {
  let prefs = defaults, nodes = baseNodes
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved) {
      const p = saved.prefs ?? {}
      prefs = {
        look: p.look === 'unix' ? 'unix' : 'xp',
        palette: { ...defaults.palette, ...p.palette },
        wallpaper: { ...defaults.wallpaper, ...p.wallpaper },
        positions: { unix: { ...p.positions?.unix }, xp: { ...p.positions?.xp } },
      }
      nodes = applyOverlay(saved.files)
    }
  } catch { /* storage blocked or corrupt: start fresh */ }
  const asked = new URLSearchParams(location.search).get('look')
  if (asked === 'unix' || asked === 'xp') prefs = { ...prefs, look: asked }

  let boot = 1
  try { if (sessionStorage.getItem('booted')) boot = 0 } catch { /* fine */ }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) boot = 0

  let s: State = { prefs, nodes, wins: [], next: 1, top: 1, ws: 0, menu: null, renaming: null, boot }
  if (!isPhone()) {
    const box = insets(prefs.look), vw = window.innerWidth, vh = window.innerHeight - box.bottom
    const left = prefs.look === 'xp' ? (vw >= 1180 ? 212 : 112) : 28
    if (vw >= 1180) {
      s = reducer(s, { t: 'open', app: 'terminal' })
      const h = 300
      s = reducer(s, { t: 'win', id: 1, patch: { x: Math.min(left + 540, vw - 710), y: vh - h - 14, h, w: 600 } })
    }
    s = reducer(s, { t: 'open', app: 'browser', arg: 'home' })
    const id = s.next - 1
    s = reducer(s, { t: 'win', id, patch: { x: left, y: box.top + 16, h: Math.min(580, vh - box.top - 32) } })
  }
  return s
}

type Os = { s: State; go: Dispatch<Action>; openNode: (id: string) => void }
const Ctx = createContext<Os | null>(null)
export const useOs = () => useContext(Ctx)!
export const newId = () => `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

export function OsProvider({ children }: { children: ReactNode }) {
  const [s, go] = useReducer(reducer, undefined, init)
  const { prefs, nodes } = s

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ prefs, files: diff(nodes) })) } catch { /* private mode */ }
  }, [prefs, nodes])

  const value = useMemo<Os>(() => ({
    s, go,
    openNode: (id) => {
      const n = s.nodes[id]
      if (!n) return
      if (n.kind === 'dir') go({ t: 'open', app: 'files', arg: id })
      else if (n.kind === 'text') go({ t: 'open', app: 'editor', arg: id })
      else if (n.kind === 'page') go({ t: 'open', app: 'browser', arg: n.page })
      else if (n.app) go({ t: 'open', app: n.app })
    },
  }), [s])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

const NAMES: Record<AppId, string> = {
  browser: 'Neuroscape', files: 'Files', terminal: 'Terminal', editor: 'Text editor', paint: 'Paint',
  mines: 'Mines', mail: 'Contact Kaleb', style: 'Style manager', resume: 'Resume', posters: 'Posters', guestbook: 'Guestbook',
}
export const trashName = (look: Look) => (look === 'xp' ? 'Recycle Bin' : 'Trash')

export function titleOf(w: Win, nodes: Nodes, look: Look): string {
  if (w.app === 'files' && w.arg === TRASH) return trashName(look)
  if (w.app === 'browser') return `${getPage(w.arg ?? 'home')?.title ?? 'Page not found'} - Neuroscape`
  if (w.app === 'files') return w.arg === HOME ? 'Home' : nodes[w.arg ?? HOME] ? labelOf(nodes[w.arg ?? HOME]) : 'Files'
  if (w.app === 'editor') return w.arg && nodes[w.arg] ? `${nodes[w.arg].name} - Text editor` : 'Untitled - Text editor'
  return NAMES[w.app]
}
export const iconOf = (w: Win): IconName => (w.app === 'files' ? (w.arg === TRASH ? 'trash' : 'folder') : w.app)

export type IconName = AppId | 'folder' | 'page' | 'text' | 'trash' | 'trashFull' | 'user' | 'computer'
