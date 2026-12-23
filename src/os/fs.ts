import { experience, leadership, projects, research } from '../data/content'

export type AppId =
  | 'browser' | 'files' | 'terminal' | 'editor' | 'paint' | 'mines' | 'mail' | 'style' | 'resume' | 'posters' | 'guestbook'

export type FsNode = {
  id: string
  name: string
  /** Friendly desktop label. Dropped once the visitor renames the item. */
  label?: string
  parent: string | null
  kind: 'dir' | 'text' | 'page' | 'app'
  content?: string
  page?: string
  app?: AppId
  /** Where a trashed item came from. */
  origin?: string
  locked?: boolean
}
export type Nodes = Record<string, FsNode>

export const HOME = 'home'
export const TRASH = 'trash'

const list: FsNode[] = [
  { id: 'root', name: '', parent: null, kind: 'dir', locked: true },
  { id: 'etc', name: 'etc', parent: 'root', kind: 'dir', locked: true },
  { id: 'motd', name: 'motd', parent: 'etc', kind: 'text', locked: true, content: 'Welcome. Type "help" for commands, or "open Research" to start reading.' },
  { id: 'users', name: 'home', parent: 'root', kind: 'dir', locked: true },
  { id: HOME, name: 'kaleb', parent: 'users', kind: 'dir', locked: true },
  { id: TRASH, name: '.trash', label: 'Trash', parent: HOME, kind: 'dir', locked: true },
  { id: 'about', name: 'about.html', label: 'About me', parent: HOME, kind: 'page', page: 'home' },
]
const dir = (id: string, name: string, items: { id: string }[]) => {
  list.push({ id: `d-${id}`, name, parent: HOME, kind: 'dir' })
  for (const i of items)
    list.push({ id: `${id}/${i.id}`, name: `${i.id}.html`, label: i.id, parent: `d-${id}`, kind: 'page', page: `${id}/${i.id}` })
}
dir('research', 'Research', research)
dir('projects', 'Projects', projects)
dir('experience', 'Experience', experience)
dir('leadership', 'Leadership', leadership)
list.push(
  { id: 'awards', name: 'awards.html', label: 'Awards', parent: HOME, kind: 'page', page: 'awards' },
  { id: 'skills', name: 'skills.html', label: 'Skills', parent: HOME, kind: 'page', page: 'skills' },
  { id: 'resume', name: 'resume.pdf', label: 'Resume', parent: HOME, kind: 'app', app: 'resume' },
  { id: 'posters', name: 'posters', label: 'Posters', parent: HOME, kind: 'app', app: 'posters' },
  { id: 'guestbook', name: 'guestbook', label: 'Guestbook', parent: HOME, kind: 'app', app: 'guestbook' },
  { id: 'd-apps', name: 'Applications', parent: HOME, kind: 'dir' },
  { id: 'a-term', name: 'terminal', label: 'Terminal', parent: 'd-apps', kind: 'app', app: 'terminal' },
  { id: 'a-mail', name: 'mail', label: 'Contact', parent: 'd-apps', kind: 'app', app: 'mail' },
  { id: 'a-edit', name: 'editor', label: 'Text editor', parent: 'd-apps', kind: 'app', app: 'editor' },
  { id: 'a-paint', name: 'paint', label: 'Paint', parent: 'd-apps', kind: 'app', app: 'paint' },
  { id: 'a-mines', name: 'mines', label: 'Mines', parent: 'd-apps', kind: 'app', app: 'mines' },
  { id: 'a-style', name: 'style', label: 'Style manager', parent: 'd-apps', kind: 'app', app: 'style' },
  { id: 'readme', name: 'readme.txt', parent: HOME, kind: 'text', content: 'This desktop is yours to mess with.\n\nEdit this file, make folders, drag things into the trash. Changes stay in your browser and nobody else sees them.\n\nTo put everything back, open the Style manager and choose Reset desktop.\n' },
)
for (const n of list) {
  const named = [...research.map((r) => ({ p: `research/${r.id}`, t: r.id })), ...projects.map((r) => ({ p: `projects/${r.id}`, t: r.name }))]
  const hit = named.find((x) => x.p === n.id)
  if (hit) n.label = hit.t
}
const pretty: Record<string, string> = {
  'research/neuropd': 'NeuroPD', 'research/mitophagy': 'Mitophagy review', 'research/operational-parallels': 'Neurons and ML',
  'research/cjd-bibliometrics': 'CJD biomarkers', 'research/hemolytic-peptides': 'Hemolytic peptides', 'research/health-misinfo': 'Mental health claims',
  'experience/tropics-lab': 'USF TROPICS Lab', 'experience/oakland': 'Oakland NLP Lab', 'experience/cheng-lab': 'USF Cheng Lab',
  'experience/thinkneuro': 'ThinkNeuro', 'experience/mit-csail': 'MIT CSAIL', 'experience/koria-lab': 'USF Koria Lab',
  'experience/nasa-genelab': 'NASA GeneLab', 'experience/adventhealth': 'AdventHealth', 'leadership/back-on-track': 'Back on Track',
  'projects/uoty-website': 'UOTY website', 'leadership/uoty': 'UOTY Florida', 'leadership/eco': 'ECO Club', 'leadership/common-ground': 'Common Ground', 'leadership/soccer': 'Soccer',
}
for (const n of list) if (pretty[n.id]) n.label = pretty[n.id]

export const baseNodes: Nodes = Object.fromEntries(list.map((n) => [n.id, n]))

export const labelOf = (n: FsNode) => n.label ?? n.name

export const children = (nodes: Nodes, id: string) => Object.values(nodes).filter((n) => n.parent === id)

export function isInside(nodes: Nodes, id: string, ancestor: string): boolean {
  for (let n: FsNode | undefined = nodes[id]; n; n = n.parent ? nodes[n.parent] : undefined) if (n.id === ancestor) return true
  return false
}

export function pathOf(nodes: Nodes, id: string): string {
  const parts: string[] = []
  for (let n: FsNode | undefined = nodes[id]; n?.parent; n = nodes[n.parent]) parts.unshift(n.name)
  return `/${parts.join('/')}`
}

export function resolve(nodes: Nodes, cwd: string, path: string): FsNode | undefined {
  let cur: FsNode | undefined = path.startsWith('/') ? nodes.root : nodes[cwd]
  const parts = path.split('/')
  if (parts[0] === '~') { cur = nodes[HOME]; parts.shift() }
  for (const part of parts) {
    if (!cur) return undefined
    if (!part || part === '.') continue
    if (part === '..') { cur = cur.parent ? nodes[cur.parent] : cur; continue }
    const kids = children(nodes, cur.id)
    cur = kids.find((k) => k.name === part)
      ?? kids.find((k) => k.name.toLowerCase() === part.toLowerCase() || k.label?.toLowerCase() === part.toLowerCase())
  }
  return cur
}

export function uniqueName(nodes: Nodes, parent: string, name: string, self?: string): string {
  const taken = new Set(children(nodes, parent).filter((n) => n.id !== self).map((n) => n.name))
  if (!taken.has(name)) return name
  const dot = name.lastIndexOf('.')
  const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, '']
  let i = 2
  while (taken.has(`${stem}-${i}${ext}`)) i++
  return `${stem}-${i}${ext}`
}

export function create(nodes: Nodes, id: string, parent: string, kind: 'dir' | 'text', name: string, content = ''): Nodes {
  const node: FsNode = { id, name: uniqueName(nodes, parent, name), parent, kind }
  if (kind === 'text') node.content = content
  return { ...nodes, [id]: node }
}

export function rename(nodes: Nodes, id: string, raw: string): Nodes {
  const n = nodes[id]
  const name = raw.replaceAll('/', '-').trim().slice(0, 60)
  if (!n || n.locked || !n.parent || !name || name === '.' || name === '..' || name === labelOf(n)) return nodes
  return { ...nodes, [id]: { ...n, name: uniqueName(nodes, n.parent, name, id), label: undefined } }
}

export function move(nodes: Nodes, id: string, parent: string): Nodes {
  const n = nodes[id]
  if (!n || n.locked || nodes[parent]?.kind !== 'dir' || n.parent === parent || isInside(nodes, parent, id)) return nodes
  if (parent !== TRASH && nodes[parent].locked && parent !== HOME) return nodes
  const origin = parent === TRASH ? (n.parent ?? HOME) : undefined
  return { ...nodes, [id]: { ...n, parent, origin, name: uniqueName(nodes, parent, n.name) } }
}

export function restore(nodes: Nodes, id: string): Nodes {
  const origin = nodes[id]?.origin
  const ok = origin && nodes[origin] && !isInside(nodes, origin, TRASH)
  return move(nodes, id, ok ? origin : HOME)
}

/** Deletes an item and everything inside it for good. */
export function purge(nodes: Nodes, id: string): Nodes {
  if (!nodes[id] || nodes[id].locked) return nodes
  return Object.fromEntries(Object.entries(nodes).filter(([k]) => !isInside(nodes, k, id)))
}

export const emptyTrash = (nodes: Nodes) => children(nodes, TRASH).reduce((acc, n) => purge(acc, n.id), nodes)

/** Only the visitor's changes are saved, so content updates still reach returning visitors. */
export type Overlay = Record<string, Partial<FsNode> | null>

export function diff(nodes: Nodes): Overlay {
  const out: Overlay = {}
  for (const id of Object.keys(baseNodes)) if (!nodes[id]) out[id] = null
  for (const [id, n] of Object.entries(nodes)) {
    const b = baseNodes[id]
    if (!b) out[id] = n
    else if (n !== b && (n.name !== b.name || n.parent !== b.parent || n.content !== b.content || n.label !== b.label))
      // JSON drops undefined, so a removed label is stored as an empty string.
      out[id] = { name: n.name, label: n.label ?? '', parent: n.parent, content: n.content, origin: n.origin }
  }
  return out
}

export function applyOverlay(overlay: unknown): Nodes {
  if (!overlay || typeof overlay !== 'object') return baseNodes
  const out: Nodes = { ...baseNodes }
  for (const [id, o] of Object.entries(overlay as Overlay)) {
    if (baseNodes[id]?.locked) continue
    if (o === null) { delete out[id]; continue }
    if (typeof o !== 'object') continue
    const merged = { ...baseNodes[id], ...o } as FsNode
    if (typeof merged.name !== 'string' || !merged.kind) continue
    if (merged.label === '') merged.label = undefined
    out[id] = merged
  }
  // Rescue anything whose folder no longer exists.
  for (const n of Object.values(out)) if (n.id !== 'root' && (!n.parent || !out[n.parent])) out[n.id] = { ...n, parent: HOME }
  return out
}
