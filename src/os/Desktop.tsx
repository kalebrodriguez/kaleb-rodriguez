import { useCallback, useEffect, useState } from 'react'
import { AppView } from '../apps/AppView'
import { Boot } from './Boot'
import { FrontPanel, MenuBar, Taskbar } from './Chrome'
import { FileIcon } from './FileIcon'
import { children, create, HOME, TRASH, uniqueName } from './fs'
import { IconDefs } from './Icon'
import { ContextMenu } from './Menu'
import { insets, newId, useOs } from './store'
import { Bay } from './Wallpaper'
import { Window } from './Window'

const CELL = { w: 92, h: 88 }

export function Desktop() {
  const { s, go } = useOs()
  const look = s.prefs.look
  const [size, setSize] = useState({ w: innerWidth, h: innerHeight })
  const [bootSeen, setBootSeen] = useState(0)
  useEffect(() => {
    const f = () => setSize({ w: innerWidth, h: innerHeight })
    addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, [])
  const booted = useCallback(() => {
    setBootSeen(s.boot)
    try { sessionStorage.setItem('booted', '1') } catch { /* fine */ }
  }, [s.boot])

  const phone = size.w < 720
  const box = insets(look)
  const icons = children(s.nodes, HOME).filter((n) => n.id !== TRASH)
  icons.push(s.nodes[TRASH])
  const rows = Math.max(1, Math.floor((size.h - box.top - box.bottom - 16) / CELL.h))
  const placed = s.prefs.positions[look]

  // Unix icons hang from the right edge, XP icons from the left.
  const at = (id: string, i: number) => {
    // The recycle bin starts in the bottom-right corner of the XP desktop.
    const bin = id === TRASH && look === 'xp' ? { x: 1e6, y: 1e6 } : undefined
    const p = placed[id] ?? bin ?? { x: 10 + Math.floor(i / rows) * CELL.w, y: 10 + (i % rows) * CELL.h }
    return { x: Math.max(0, Math.min(p.x, size.w - CELL.w)), y: Math.max(0, Math.min(p.y, size.h - box.top - box.bottom - CELL.h)) }
  }

  function add(kind: 'dir' | 'text') {
    const id = newId()
    go({ t: 'nodes', fn: (n) => create(n, id, HOME, kind, uniqueName(n, HOME, kind === 'dir' ? 'New folder' : 'untitled.txt')) })
    go({ t: 'rename', id })
  }

  const wall = s.prefs.wallpaper[look]
  return (
    <div className="os" data-look={look} data-palette={s.prefs.palette[look]} data-wall={wall}>
      <IconDefs />
      <main className="desktop" data-drop={HOME} style={{ top: box.top, bottom: box.bottom }}
        onContextMenu={(e) => {
          e.preventDefault()
          go({ t: 'menu', menu: { x: e.clientX, y: e.clientY, items: [
            { label: 'New folder', run: () => add('dir') },
            { label: 'New text file', run: () => add('text') },
            { label: '', line: true },
            { label: 'Line up icons', run: () => go({ t: 'arrange' }) },
            { label: 'Open terminal', run: () => go({ t: 'open', app: 'terminal' }) },
            { label: 'Change style', run: () => go({ t: 'open', app: 'style' }) },
          ] } })
        }}>
        {look === 'xp' && wall !== 'plain' && <Bay dusk={wall === 'dusk'} />}
        <h1 className="sr">Kaleb Rodriguez</h1>
        <div className="icons">
          {icons.map((n, i) => {
            const p = at(n.id, i)
            return <FileIcon key={n.id} node={n}
              style={phone ? undefined : { position: 'absolute', top: p.y, [look === 'unix' ? 'right' : 'left']: p.x }}
              onPlace={phone ? undefined : (dx, dy) => go({ t: 'place', id: n.id, x: p.x + (look === 'unix' ? -dx : dx), y: p.y + dy })} />
          })}
        </div>
      </main>
      {look === 'unix' && <MenuBar />}
      {s.wins.map((w) => <Window key={w.id} win={w}><AppView win={w} /></Window>)}
      {look === 'unix' ? <FrontPanel /> : <Taskbar />}
      <ContextMenu />
      {s.boot > bootSeen && <Boot key={s.boot} look={look} done={booted} />}
    </div>
  )
}
