import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { children, emptyTrash, labelOf, move, purge, rename, restore, TRASH, type FsNode } from './fs'
import { Icon } from './Icon'
import { trashName, useOs, type IconName, type MenuItem } from './store'

const iconFor = (n: FsNode, full: boolean): IconName =>
  n.id === TRASH ? (full ? 'trashFull' : 'trash') : n.id === 'about' ? 'user' : n.kind === 'dir' ? 'folder' : n.kind === 'app' ? n.app! : n.kind

export function FileIcon({ node, style, onPlace }: { node: FsNode; style?: CSSProperties; onPlace?: (dx: number, dy: number) => void }) {
  const { s, go, openNode } = useOs()
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const held = useRef(false)
  const renaming = s.renaming === node.id
  const label = node.id === TRASH ? trashName(s.prefs.look) : labelOf(node)
  const icon = iconFor(node, node.id === TRASH && children(s.nodes, TRASH).length > 0)
  const trashed = node.parent === TRASH

  useEffect(() => { if (renaming) input.current?.select() }, [renaming])

  const open = () => (trashed ? undefined : openNode(node.id))
  const commit = (v: string) => { go({ t: 'nodes', fn: (n) => rename(n, node.id, v) }); go({ t: 'rename', id: null }) }

  function showMenu(x: number, y: number) {
    const items: MenuItem[] = trashed
      ? [
          { label: 'Put back', run: () => go({ t: 'nodes', fn: (n) => restore(n, node.id) }) },
          { label: 'Delete forever', run: () => go({ t: 'nodes', fn: (n) => purge(n, node.id) }) },
        ]
      : [
          { label: 'Open', run: open },
          ...(node.id === TRASH ? [{ label: `Empty ${trashName(s.prefs.look)}`, disabled: icon === 'trash', run: () => go({ t: 'nodes', fn: emptyTrash }) }] : []),
          { label: '', line: true },
          { label: 'Rename', disabled: node.locked, run: () => go({ t: 'rename', id: node.id }) },
          { label: `Move to ${trashName(s.prefs.look)}`, disabled: node.locked, run: () => go({ t: 'nodes', fn: (n) => move(n, node.id, TRASH) }) },
        ]
    go({ t: 'menu', menu: { x, y, items } })
  }

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    held.current = false
    if (e.button !== 0) return
    const el = e.currentTarget, sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch'
    let dragging = false
    // Capture right away, or a fast flick leaves the icon before the drag starts.
    el.setPointerCapture(e.pointerId)
    const hold = touch ? window.setTimeout(() => { held.current = true; stop(); showMenu(sx, sy) }, 500) : 0
    const mv = (m: globalThis.PointerEvent) => {
      if (!dragging && Math.hypot(m.clientX - sx, m.clientY - sy) < 6) return
      clearTimeout(hold)
      if (touch) return
      dragging = true
      setGhost({ x: m.clientX, y: m.clientY })
    }
    const up = (m: globalThis.PointerEvent) => {
      stop()
      if (!dragging) return
      const target = document.elementsFromPoint(m.clientX, m.clientY).map((t) => t.closest<HTMLElement>('[data-drop]')).find((t) => t && t !== el)?.dataset.drop
      if (target && target !== node.parent && target !== node.id) go({ t: 'nodes', fn: (n) => move(n, node.id, target) })
      else if (target === node.parent) onPlace?.(m.clientX - sx, m.clientY - sy)
    }
    function stop() {
      clearTimeout(hold)
      setGhost(null)
      el.removeEventListener('pointermove', mv)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', stop)
    }
    el.addEventListener('pointermove', mv)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', stop)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') { e.preventDefault(); open() }
    if (e.key === 'F2' && !node.locked) { e.preventDefault(); go({ t: 'rename', id: node.id }) }
    if (e.key === 'Delete' && !node.locked && !trashed) go({ t: 'nodes', fn: (n) => move(n, node.id, TRASH) })
    if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
      e.preventDefault()
      const r = btn.current!.getBoundingClientRect()
      showMenu(r.left + 20, r.top + 30)
    }
  }

  if (renaming) return (
    <div className="file" style={style}>
      <Icon name={icon} size={40} />
      <input ref={input} className="rename" aria-label="New name" defaultValue={label} autoFocus maxLength={60}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.currentTarget.value = label; e.currentTarget.blur() } }} />
    </div>
  )

  return (
    <>
      <button ref={btn} className="file" style={{ ...style, opacity: ghost ? 0.4 : undefined }} data-drop={node.kind === 'dir' ? node.id : undefined}
        onPointerDown={onPointerDown} onKeyDown={onKeyDown}
        onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); showMenu(e.clientX, e.clientY) }}
        onDoubleClick={open}
        onClick={(e) => { if (!held.current && ((e.nativeEvent as globalThis.PointerEvent).pointerType === 'touch' || e.detail === 0)) open() }}>
        <Icon name={icon} size={40} />
        <span>{label}</span>
      </button>
      {ghost && createPortal(<div className="ghost" style={{ left: ghost.x - 20, top: ghost.y - 20 }}><Icon name={icon} size={40} /></div>, document.body)}
    </>
  )
}
