import { useEffect, useRef, useState, type PointerEvent } from 'react'

const COLORS = ['#000000', '#7f7f7f', '#ffffff', '#b3262e', '#e8772e', '#f2c230', '#3f9a4a', '#2f86b0', '#2b4bb0', '#7a3fa0', '#d9669a', '#7d4f33']
const TOOLS = ['Pencil', 'Eraser', 'Line', 'Box', 'Fill'] as const
const W = 520, H = 340

function fill(ctx: CanvasRenderingContext2D, x: number, y: number, hex: string) {
  const img = ctx.getImageData(0, 0, W, H)
  const px = new Uint32Array(img.data.buffer)
  const n = parseInt(hex.slice(1), 16)
  const to = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0
  const from = px[y * W + x]
  if (from === to) return
  const stack = [y * W + x]
  while (stack.length) {
    const i = stack.pop()!
    if (px[i] !== from) continue
    px[i] = to
    if (i % W) stack.push(i - 1)
    if (i % W < W - 1) stack.push(i + 1)
    if (i >= W) stack.push(i - W)
    if (i < W * (H - 1)) stack.push(i + W)
  }
  ctx.putImageData(img, 0, 0)
}

export function Paint() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<(typeof TOOLS)[number]>('Pencil')
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(4)
  const drag = useRef<{ x: number; y: number; snap: ImageData } | null>(null)
  const undo = useRef<ImageData[]>([])
  const ctx = () => ref.current!.getContext('2d', { willReadFrequently: true })!

  const clear = () => { const c = ctx(); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H) }
  useEffect(clear, [])

  const at = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return { x: Math.floor(((e.clientX - r.left) / r.width) * W), y: Math.floor(((e.clientY - r.top) / r.height) * H) }
  }
  const remember = () => { const snap = ctx().getImageData(0, 0, W, H); undo.current = [...undo.current.slice(-19), snap]; return snap }
  const stroke = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const c = ctx()
    c.strokeStyle = tool === 'Eraser' ? '#fff' : color
    c.lineWidth = tool === 'Eraser' ? size * 3 : size
    c.lineCap = 'round'
    c.beginPath()
    if (tool === 'Box') c.rect(a.x, a.y, b.x - a.x, b.y - a.y)
    else { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y) }
    c.stroke()
  }
  function down(e: PointerEvent) {
    if (e.button !== 0) return
    const p = at(e), snap = remember()
    if (tool === 'Fill') { if (p.x >= 0 && p.y >= 0 && p.x < W && p.y < H) fill(ctx(), p.x, p.y, color); return }
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { ...p, snap }
    stroke(p, p)
  }
  function move(e: PointerEvent) {
    const d = drag.current
    if (!d) return
    const p = at(e)
    if (tool === 'Line' || tool === 'Box') { ctx().putImageData(d.snap, 0, 0); stroke(d, p) }
    else { stroke(d, p); drag.current = { ...p, snap: d.snap } }
  }
  function save() {
    const a = document.createElement('a')
    a.href = ref.current!.toDataURL('image/png')
    a.download = 'painting.png'
    a.click()
  }

  return (
    <div className="paint">
      <div className="toolbar">
        {TOOLS.map((t) => <button key={t} className="btn" aria-pressed={tool === t} onClick={() => setTool(t)}>{t}</button>)}
        <label>Size <input type="range" min="1" max="24" value={size} onChange={(e) => setSize(+e.target.value)} /></label>
        <button className="btn" onClick={() => { const last = undo.current.pop(); if (last) ctx().putImageData(last, 0, 0) }}>Undo</button>
        <button className="btn" onClick={() => { remember(); clear() }}>Clear</button>
        <button className="btn" onClick={save}>Save PNG</button>
      </div>
      <div className="canvas"><canvas ref={ref} width={W} height={H} aria-label="Drawing area" onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} /></div>
      <div className="swatches" role="group" aria-label="Color">
        {COLORS.map((c) => <button key={c} style={{ background: c }} aria-label={c} aria-pressed={c === color} onClick={() => setColor(c)} />)}
      </div>
    </div>
  )
}
