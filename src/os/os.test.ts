import { describe, expect, it } from 'vitest'
import { applyOverlay, baseNodes, children, create, diff, emptyTrash, HOME, move, rename, resolve, restore, TRASH } from './fs'
import { blank, deal, dig, isLost, isWon, MINES } from './mines'
import { posters } from '../data/content'
import { getPage, pages } from './pages'
import { complete, run } from './shell'

let n = 0
const sh = (line: string, nodes = baseNodes, cwd = HOME) => run(line, { nodes, cwd, history: [], look: 'unix', newId: () => `t${n++}` })
const roundTrip = (nodes: typeof baseNodes) => applyOverlay(JSON.parse(JSON.stringify(diff(nodes))))

const publicFiles = Object.keys(import.meta.glob('/public/**/*.{webp,pdf}'))

describe('file system', () => {
  it('every page file and internal link points at a real page', () => {
    for (const f of Object.values(baseNodes)) if (f.page) expect(getPage(f.page), f.id).toBeDefined()
    for (const p of pages) for (const e of p.index?.entries ?? []) if (e.path) expect(getPage(e.path), e.path).toBeDefined()
  })
  it('every poster belongs to a research page and has its files', () => {
    for (const p of posters) {
      expect(getPage(`research/${p.id}`)?.poster).toBe(p)
      for (const f of [p.src, p.pdf]) expect(publicFiles).toContain(`/public${f}`)
    }
  })
  it('trashes and restores to the original folder', () => {
    const t = move(baseNodes, 'projects/kora', TRASH)
    expect(t['projects/kora'].parent).toBe(TRASH)
    expect(restore(t, 'projects/kora')['projects/kora'].parent).toBe('d-projects')
  })
  it('restores to the desktop when the original folder is gone', () => {
    let t = move(baseNodes, 'projects/kora', TRASH)
    t = move(t, 'd-projects', TRASH)
    expect(restore(t, 'projects/kora')['projects/kora'].parent).toBe(HOME)
  })
  it('refuses cycles and locked items', () => {
    const a = create(create(baseNodes, 'a', HOME, 'dir', 'a'), 'b', 'a', 'dir', 'b')
    expect(move(a, 'a', 'b')).toBe(a)
    expect(move(a, TRASH, 'a')).toBe(a)
  })
  it('empties folders with their contents, and that survives a reload', () => {
    const t = roundTrip(emptyTrash(move(baseNodes, 'd-projects', TRASH)))
    expect(t['d-projects']).toBeUndefined()
    expect(t['projects/kora']).toBeUndefined()
    expect(t['research/neuropd']).toBeDefined()
  })
  it('keeps renames, new files, and trash through a reload', () => {
    let t = create(baseNodes, 'x', HOME, 'text', 'notes.txt', 'hi')
    t = move(rename(t, 'about', 'me.html'), 'awards', TRASH)
    const back = roundTrip(t)
    expect(back.x.content).toBe('hi')
    expect(back.about).toMatchObject({ name: 'me.html', label: undefined })
    expect(restore(back, 'awards').awards.parent).toBe(HOME)
  })
  it('ignores corrupt saved data', () => {
    expect(applyOverlay('junk')).toBe(baseNodes)
    expect(applyOverlay({ z: { name: 3 }, root: null }).root).toBeDefined()
  })
})

describe('shell', () => {
  it('walks folders and reads pages', () => {
    const cwd = sh('cd Research').cwd!
    expect(sh('ls', baseNodes, cwd).out).toContain('neuropd.html')
    expect(sh('cat neuropd.html', baseNodes, cwd).out).toContain('329')
    expect(sh('cd ..', baseNodes, cwd).cwd).toBe(HOME)
    expect(sh('pwd').out).toBe('/home/kaleb')
  })
  it('writes and appends files', () => {
    const a = sh('echo "hello there" > hi.txt').nodes!
    const b = sh('echo again >> hi.txt', a).nodes!
    expect(resolve(b, HOME, 'hi.txt')?.content).toBe('hello there\nagain\n')
  })
  it('protects the system and trashes instead of deleting', () => {
    expect(sh('rm /etc').out).toContain('permission denied')
    expect(sh('mkdir /etc/x').nodes).toBeUndefined()
    expect(children(sh('rm awards.html').nodes!, TRASH)).toHaveLength(1)
  })
  it('opens apps by name and reports unknown commands', () => {
    expect(sh('open terminal').open).toBe('a-term')
    expect(sh('open resume').open).toBe('resume')
    expect(sh('look xp').look).toBe('xp')
    expect(sh('blorp').out).toContain('command not found')
  })
  it('completes commands and paths', () => {
    expect(complete('neo', baseNodes, HOME)).toBe('neofetch ')
    expect(complete('cd Res', baseNodes, HOME)).toBe('cd Research/')
    expect(complete('cat Research/neu', baseNodes, HOME)).toBe('cat Research/neuropd.html ')
  })
})

describe('mines', () => {
  it('never puts a mine on the first click, and can be won', () => {
    for (let i = 0; i < 81; i++) {
      const b = deal(blank(), i)
      expect(b.filter((c) => c.mine)).toHaveLength(MINES)
      expect(b[i].near).toBe(0)
      expect(isLost(dig(b, i))).toBe(false)
      expect(isWon(b.reduce((acc, c, k) => (c.mine ? acc : dig(acc, k)), b))).toBe(true)
    }
  })
})
