import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Icon } from './Icon'
import { activeId, iconOf, insets, titleOf, useOs, type Win } from './store'

const EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const

export function Window({ win, children }: { win: Win; children: ReactNode }) {
  const { s, go } = useOs()
  const ref = useRef<HTMLElement>(null)
  const [live, setLive] = useState<Partial<Win> | null>(null)
  const look = s.prefs.look
  const active = activeId(s) === win.id
  const title = titleOf(win, s.nodes, look)
  const hidden = win.min || (look === 'unix' && win.ws !== s.ws)
  const box = { ...win, ...live }

  // New windows take the keyboard unless something inside already has it.
  useEffect(() => { if (active && !ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true }) }, [active])

  function track(e: PointerEvent, edge?: string) {
    if (e.button !== 0 || win.max || window.innerWidth < 720) return
    e.preventDefault()
    go({ t: 'focus', id: win.id })
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const sx = e.clientX, sy = e.clientY, top = insets(look).top
    let last: Partial<Win> = {}
    const onMove = (ev: Event) => {
      const m = ev as globalThis.PointerEvent
      const dx = m.clientX - sx, dy = m.clientY - sy
      if (!edge) last = {
        x: Math.max(80 - win.w, Math.min(win.x + dx, innerWidth - 80)),
        y: Math.max(top, Math.min(win.y + dy, innerHeight - insets(look).bottom - 30)),
      }
      else {
        const p: Partial<Win> = {}
        if (edge.includes('e')) p.w = Math.max(240, win.w + dx)
        if (edge.includes('s')) p.h = Math.max(160, win.h + dy)
        if (edge.includes('w')) { p.w = Math.max(240, win.w - dx); p.x = win.x + win.w - p.w }
        if (edge.includes('n')) { p.h = Math.min(Math.max(160, win.h - dy), win.y + win.h - top); p.y = win.y + win.h - p.h }
        last = p
      }
      setLive(last)
    }
    const done = () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', done)
      el.removeEventListener('pointercancel', done)
      go({ t: 'win', id: win.id, patch: last })
      setLive(null)
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', done)
    el.addEventListener('pointercancel', done)
  }

  const toggleMax = () => go({ t: 'win', id: win.id, patch: { max: !win.max } })
  const close = () => go({ t: 'close', id: win.id })
  const min = () => go({ t: 'min', id: win.id })

  function windowMenu(e: { currentTarget: Element }) {
    const r = e.currentTarget.getBoundingClientRect()
    go({ t: 'menu', menu: { x: r.left, y: r.bottom, items: [
      { label: win.max ? 'Restore' : 'Maximize', run: toggleMax },
      { label: 'Minimize', run: min },
      ...(look === 'unix' ? [0, 1, 2, 3].filter((i) => i !== win.ws).map((i) => ({ label: `Move to workspace ${WORKSPACES[i]}`, line: false, run: () => go({ t: 'win', id: win.id, patch: { ws: i } }) })) : []),
      { label: '', line: true },
      { label: 'Close', run: close },
    ] } })
  }

  return (
    <section ref={ref} tabIndex={-1} role="dialog" aria-label={title} hidden={hidden}
      className={`win app-${win.app} ${active ? 'active' : ''} ${win.max ? 'max' : ''}`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, zIndex: win.z }}
      onPointerDownCapture={() => go({ t: 'focus', id: win.id })}>
      <header className="title" onPointerDown={(e) => { if (!(e.target as Element).closest('button')) track(e) }}
        onDoubleClick={(e) => { if (!(e.target as Element).closest('button')) toggleMax() }}>
        <button className="tb tb-menu" aria-label="Window menu" onClick={windowMenu} onDoubleClick={close}>{look === 'xp' ? <Icon name={iconOf(win)} size={16} /> : <i />}</button>
        <h2>{title}</h2>
        <button className="tb tb-min" aria-label="Minimize" onClick={min}><i /></button>
        <button className="tb tb-max" aria-label={win.max ? 'Restore' : 'Maximize'} onClick={toggleMax}><i /></button>
        <button className="tb tb-close" aria-label="Close" onClick={close}><i /></button>
      </header>
      <div className="body">{children}</div>
      {EDGES.map((d) => <div key={d} className={`edge edge-${d}`} onPointerDown={(e) => track(e, d)} />)}
    </section>
  )
}

const WORKSPACES = ['One', 'Two', 'Three', 'Four']
