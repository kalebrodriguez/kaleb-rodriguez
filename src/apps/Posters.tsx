import { useRef, useState, type PointerEvent } from 'react'
import { posters } from '../data/content'
import { useOs, type Win } from '../os/store'

const ZOOMS = [1, 1.5, 2.25, 3.5]

export function Posters({ win }: { win: Win }) {
  const { go } = useOs()
  const [zoom, setZoom] = useState(0)
  const view = useRef<HTMLDivElement>(null)
  const grab = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const poster = posters.find((p) => p.id === win.arg) ?? posters[0]

  function pick(id: string) {
    setZoom(0)
    view.current?.scrollTo(0, 0)
    go({ t: 'win', id: win.id, patch: { arg: id } })
  }
  /** Zooms while keeping the middle of the view where it was. */
  function zoomTo(next: number) {
    const v = view.current!
    const cx = (v.scrollLeft + v.clientWidth / 2) / v.scrollWidth, cy = (v.scrollTop + v.clientHeight / 2) / v.scrollHeight
    setZoom(next)
    requestAnimationFrame(() => v.scrollTo(cx * v.scrollWidth - v.clientWidth / 2, cy * v.scrollHeight - v.clientHeight / 2))
  }
  // Touch screens already scroll by dragging; this gives a mouse the same thing.
  function down(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const v = view.current!
    const r = v.getBoundingClientRect()
    if (e.clientX - r.left > v.clientWidth || e.clientY - r.top > v.clientHeight) return
    v.setPointerCapture(e.pointerId)
    grab.current = { x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop }
  }
  const move = (e: PointerEvent) => {
    const g = grab.current
    if (g) view.current!.scrollTo(g.left - (e.clientX - g.x), g.top - (e.clientY - g.y))
  }
  const drop = () => { grab.current = null }

  return (
    <div className="posters">
      <div className="toolbar" role="group" aria-label="Choose a poster">
        {posters.map((p) => <button key={p.id} className="btn" aria-pressed={p === poster} onClick={() => pick(p.id)}>{p.name}</button>)}
      </div>
      <div className="toolbar">
        <button className="btn" disabled={zoom === ZOOMS.length - 1} onClick={() => zoomTo(zoom + 1)}>Zoom in</button>
        <button className="btn" disabled={zoom === 0} onClick={() => zoomTo(zoom - 1)}>Zoom out</button>
        <button className="btn" onClick={() => go({ t: 'open', app: 'browser', arg: `research/${poster.id}` })}>About this research</button>
        <a className="btn" href={poster.pdf} target="_blank" rel="noreferrer">Open PDF</a>
      </div>
      <div className="view" ref={view} tabIndex={0} role="region" aria-label="Poster" onPointerDown={down} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
        <img key={poster.id} src={poster.src} alt={poster.alt} width={poster.width} height={poster.height} draggable={false} style={{ width: `${ZOOMS[zoom] * 100}%` }} />
      </div>
      <div className="status">{poster.where}</div>
    </div>
  )
}
