import { profile } from '../data/content'
import { children, create, HOME, labelOf, move, pathOf, purge, rename, resolve, TRASH, type FsNode, type Nodes } from './fs'
import { getPage, pageText } from './pages'

export type Look = 'unix' | 'xp'
export type ShellResult = {
  out: string
  cwd?: string
  nodes?: Nodes
  open?: string
  look?: Look
  clear?: boolean
  exit?: boolean
}
type Ctx = { nodes: Nodes; cwd: string; history: string[]; look: Look; newId: () => string }

const HELP: [string, string][] = [
  ['ls [-l] [folder]', 'list files'],
  ['cd <folder>', 'change folder'],
  ['cat <file>', 'print a file'],
  ['open <name>', 'open a file, folder, or app in a window'],
  ['tree', 'show everything as a tree'],
  ['grep <word>', 'search every page and file'],
  ['mkdir, touch, mv, rm', 'make, rename, move, or trash things'],
  ['echo text > file', 'write a file'],
  ['neofetch', 'about this machine'],
  ['look unix | xp', 'change the desktop'],
  ['whoami, pwd, date, uname, history, clear, exit', ''],
]
export const COMMANDS = ['help', 'ls', 'cd', 'cat', 'open', 'tree', 'grep', 'mkdir', 'touch', 'mv', 'rm', 'echo', 'neofetch', 'look', 'whoami', 'pwd', 'date', 'uname', 'history', 'clear', 'exit', 'sudo']

const NEURON = [
  '   \\  |  /        ',
  ' \\  \\ | /  /      ',
  '  \\__(@)__/       ',
  ' /   / \\   \\      ',
  '/   /  |    \\     ',
  '       |          ',
  '       \\__.__/    ',
  '          |  \\    ',
]

export const promptFor = (nodes: Nodes, cwd: string) =>
  `kaleb@tampa:${pathOf(nodes, nodes[cwd] ? cwd : HOME).replace(/^\/home\/kaleb/, '~')}$`

const textOf = (n: FsNode): string | undefined => {
  if (n.kind === 'text') return n.content ?? ''
  const page = n.page ? getPage(n.page) : undefined
  return page && pageText(page)
}

export function tokenize(line: string): string[] {
  return [...line.matchAll(/"([^"]*)"|'([^']*)'|(>>|>)|([^\s"'>]+)/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? m[4])
}

export function run(line: string, ctx: Ctx): ShellResult {
  const args = tokenize(line)
  const cmd = args.shift()?.toLowerCase()
  const { nodes } = ctx
  const cwd = nodes[ctx.cwd] ? ctx.cwd : HOME
  const find = (p: string) => resolve(nodes, cwd, p)
  const missing = (p: string) => ({ out: `${cmd}: ${p}: no such file or folder` })
  if (!cmd) return { out: '' }
  if (/[|]/.test(line) && cmd !== 'look') return { out: 'Pipes are not supported here. Try "grep <word>" on its own.' }

  /** Splits "dir/new-name" into the folder it belongs to and the final name. */
  const target = (p: string) => {
    const cut = p.lastIndexOf('/')
    const parent = cut < 0 ? nodes[cwd] : find(p.slice(0, cut) || '/')
    return { parent, name: p.slice(cut + 1) }
  }
  const writable = (d?: FsNode): d is FsNode => !!d && d.kind === 'dir' && d.id !== TRASH && (!d.locked || d.id === HOME)

  switch (cmd) {
    case 'help':
      return { out: HELP.map(([a, b]) => (b ? a.padEnd(24) + b : a)).join('\n') }
    case 'ls': {
      const long = args.some((a) => /^-\w*l/.test(a))
      const all = args.some((a) => /^-\w*a/.test(a))
      const p = args.find((a) => !a.startsWith('-')) ?? '.'
      const n = find(p)
      if (!n) return missing(p)
      const items = (n.kind === 'dir' ? children(nodes, n.id) : [n]).filter((k) => all || !k.name.startsWith('.'))
      const show = (k: FsNode) => k.name + (k.kind === 'dir' ? '/' : k.kind === 'app' ? '*' : '')
      if (!long) return { out: items.map(show).join('  ') }
      return {
        out: items.map((k) => {
          const size = String(textOf(k)?.length ?? 512).padStart(6)
          return `${k.kind === 'dir' ? 'drwxr-xr-x' : k.kind === 'app' ? '-rwxr-xr-x' : '-rw-r--r--'} kaleb ${size} ${show(k)}`
        }).join('\n'),
      }
    }
    case 'cd': {
      const n = find(args[0] ?? '~')
      if (!n) return missing(args[0])
      return n.kind === 'dir' ? { out: '', cwd: n.id } : { out: `cd: ${args[0]}: not a folder` }
    }
    case 'pwd':
      return { out: pathOf(nodes, cwd) }
    case 'cat': {
      if (!args[0]) return { out: 'cat: name a file, like "cat about.html"' }
      return {
        out: args.map((a) => {
          const n = find(a)
          if (!n) return missing(a).out
          return textOf(n) ?? `cat: ${a}: ${n.kind === 'dir' ? 'is a folder' : 'is an app. Try "open"'}`
        }).join('\n\n'),
      }
    }
    case 'open': {
      if (!args[0]) return { out: 'open: name something, like "open Projects"' }
      const p = args.join(' ')
      const n = find(p) ?? resolve(nodes, 'd-apps', p)
      return n ? { out: `Opening ${labelOf(n)}`, open: n.id } : missing(p)
    }
    case 'tree': {
      const walk = (id: string, pad: string): string[] =>
        children(nodes, id).filter((k) => !k.name.startsWith('.')).flatMap((k, i, a) => {
          const last = i === a.length - 1
          return [`${pad}${last ? '`-- ' : '|-- '}${k.name}`, ...(k.kind === 'dir' ? walk(k.id, pad + (last ? '    ' : '|   ')) : [])]
        })
      return { out: ['.', ...walk(cwd, '')].join('\n') }
    }
    case 'grep': {
      const q = args[0]?.toLowerCase()
      if (!q) return { out: 'grep: give me a word, like "grep parkinson"' }
      const hits = Object.values(nodes).flatMap((n) =>
        (textOf(n) ?? '').split('\n').filter((l) => l.toLowerCase().includes(q)).slice(0, 2)
          .map((l) => `${pathOf(nodes, n.id).replace('/home/kaleb/', '')}: ${l.trim().slice(0, 110)}`))
      return { out: hits.length ? hits.join('\n') : `Nothing matches "${args[0]}".` }
    }
    case 'mkdir':
    case 'touch': {
      if (!args[0]) return { out: `${cmd}: give it a name` }
      const { parent, name } = target(args[0].replace(/\/+$/, ''))
      if (!writable(parent) || !name) return { out: `${cmd}: ${args[0]}: permission denied` }
      if (children(nodes, parent.id).some((k) => k.name === name))
        return { out: cmd === 'touch' ? '' : `mkdir: ${args[0]}: already exists` }
      return { out: '', nodes: create(nodes, ctx.newId(), parent.id, cmd === 'mkdir' ? 'dir' : 'text', name) }
    }
    case 'echo': {
      const at = args.findIndex((a) => a === '>' || a === '>>')
      if (at < 0) return { out: args.join(' ') }
      const file = args[at + 1]
      if (!file) return { out: 'echo: name a file after >' }
      const text = `${args.slice(0, at).join(' ')}\n`
      const n = find(file)
      if (n) {
        if (n.kind !== 'text' || n.locked) return { out: `echo: ${file}: permission denied` }
        return { out: '', nodes: { ...nodes, [n.id]: { ...n, content: (args[at] === '>>' ? n.content ?? '' : '') + text } } }
      }
      const { parent, name } = target(file)
      if (!writable(parent) || !name) return { out: `echo: ${file}: permission denied` }
      return { out: '', nodes: create(nodes, ctx.newId(), parent.id, 'text', name, text) }
    }
    case 'mv': {
      const [a, b] = args
      if (!a || !b) return { out: 'mv: use "mv <item> <folder or new name>"' }
      const n = find(a)
      if (!n) return missing(a)
      const to = find(b)
      const next = to?.kind === 'dir' ? move(nodes, n.id, to.id) : to || b.includes('/') ? nodes : rename(nodes, n.id, b)
      return next === nodes ? { out: `mv: cannot move ${a} to ${b}` } : { out: '', nodes: next }
    }
    case 'rm':
    case 'rmdir': {
      const names = args.filter((a) => !a.startsWith('-'))
      if (!names.length) return { out: 'rm: name something to throw away' }
      let next = nodes
      const out: string[] = []
      for (const a of names) {
        const n = find(a)
        if (!n) out.push(missing(a).out)
        else if (n.locked) out.push(`rm: ${a}: permission denied`)
        else if (n.parent === TRASH) next = purge(next, n.id)
        else { next = move(next, n.id, TRASH); out.push(`Moved ${n.name} to the trash.`) }
      }
      return { out: out.join('\n'), nodes: next }
    }
    case 'whoami':
      return { out: `${profile.name}. ${profile.tagline}` }
    case 'date':
      return { out: new Date().toString() }
    case 'uname':
      return { out: 'KalebOS 4.1 tampa 2026' }
    case 'history':
      return { out: ctx.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n') }
    case 'neofetch': {
      const info = [
        'kaleb@tampa',
        '-----------',
        `Desktop:  ${ctx.look === 'unix' ? 'Unix' : 'XP'} look`,
        'Uptime:   senior year, May 2027',
        'Labs:     USF TROPICS, USF Cheng, Oakland NLP',
        'Shell:    Python, Swift, Java, JavaScript',
        'Locale:   English, Amharic',
        `Contact:  ${profile.email}`,
      ]
      return { out: NEURON.map((l, i) => l + (info[i] ?? '')).join('\n') }
    }
    case 'look': {
      const l = args[0]?.toLowerCase()
      return l === 'unix' || l === 'xp' ? { out: `Switched to the ${l === 'unix' ? 'Unix' : 'XP'} look.`, look: l } : { out: 'look: choose "look unix" or "look xp"' }
    }
    case 'sudo':
      return { out: 'kaleb is not in the sudoers file. This incident will be reported to his mom.' }
    case 'clear':
      return { out: '', clear: true }
    case 'exit':
      return { out: '', exit: true }
    default:
      return { out: `${cmd}: command not found. Type "help" for a list.` }
  }
}

export function complete(line: string, nodes: Nodes, cwd: string): string {
  const cut = line.lastIndexOf(' ') + 1
  const word = line.slice(cut)
  if (!word) return line
  let options: string[]
  if (cut === 0) options = COMMANDS.filter((c) => c.startsWith(word))
  else {
    const slash = word.lastIndexOf('/') + 1
    const folder = slash ? resolve(nodes, cwd, word.slice(0, slash)) : nodes[cwd]
    if (!folder) return line
    options = children(nodes, folder.id)
      .filter((k) => k.name.toLowerCase().startsWith(word.slice(slash).toLowerCase()) && (word.slice(slash) || !k.name.startsWith('.')))
      .map((k) => word.slice(0, slash) + k.name + (k.kind === 'dir' ? '/' : ''))
  }
  if (!options.length) return line
  const exact = options.filter((o) => o.startsWith(word))
  if (exact.length) options = exact
  let common = options[0]
  for (const o of options) while (!o.startsWith(common)) common = common.slice(0, -1)
  return line.slice(0, cut) + (common.length >= word.length ? common : word) + (options.length === 1 && !common.endsWith('/') ? ' ' : '')
}
