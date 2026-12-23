import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useOs } from './store'

export function ContextMenu() {
  const { s, go } = useOs()
  const menu = s.menu
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  useLayoutEffect(() => {
    if (!menu || !ref.current) return
    const { offsetWidth: w, offsetHeight: h } = ref.current
    setPos({
      x: Math.max(4, Math.min(menu.x, innerWidth - w - 4)),
      y: Math.max(4, menu.up || menu.y + h > innerHeight - 4 ? menu.y - h : menu.y),
    })
    ref.current.querySelector('button')?.focus({ preventScroll: true })
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const back = document.activeElement
    const away = (e: Event) => { if (!ref.current?.contains(e.target as Node)) go({ t: 'menu', menu: null }) }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { go({ t: 'menu', menu: null }); (back as HTMLElement | null)?.focus?.() }
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
      if (!step) return
      e.preventDefault()
      const all = [...ref.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
      const i = all.indexOf(document.activeElement as HTMLButtonElement)
      all[(i + step + all.length) % all.length]?.focus()
    }
    // Wait a tick so the press that opened the menu does not close it.
    const t = setTimeout(() => addEventListener('pointerdown', away, true))
    addEventListener('keydown', key)
    return () => { clearTimeout(t); removeEventListener('pointerdown', away, true); removeEventListener('keydown', key) }
  }, [menu, go])

  if (!menu) return null
  return (
    <div ref={ref} className="menu" role="menu" style={{ left: pos.x, top: pos.y }} onContextMenu={(e) => e.preventDefault()}>
      {menu.items.map((m, i) => m.line ? <hr key={i} /> : (
        <button key={i} role="menuitem" disabled={m.disabled} onClick={() => { go({ t: 'menu', menu: null }); m.run?.() }}>
          <span>{m.checked ? '✓' : ''}</span>{m.label}
        </button>
      ))}
    </div>
  )
}
