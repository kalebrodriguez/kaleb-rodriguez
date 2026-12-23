import { useEffect, useState } from 'react'
import { blank, deal, dig, isLost, isWon, MINES } from '../os/mines'

export function Mines() {
  const [cells, setCells] = useState(blank)
  const [flagging, setFlagging] = useState(false)
  const [secs, setSecs] = useState(0)
  const lost = isLost(cells), won = isWon(cells), over = lost || won
  const started = cells.some((c) => c.mine)

  useEffect(() => {
    if (!started || over) return
    const t = setInterval(() => setSecs((n) => Math.min(999, n + 1)), 1000)
    return () => clearInterval(t)
  }, [started, over])

  const flag = (i: number) => { if (!over && !cells[i].open) setCells(cells.map((c, k) => (k === i ? { ...c, flag: !c.flag } : c))) }
  const press = (i: number) => {
    if (over) return
    if (flagging) return flag(i)
    if (cells[i].flag) return
    setCells(dig(started ? cells : deal(cells, i), i))
  }
  const reset = () => { setCells(blank()); setSecs(0) }
  const pad = (n: number) => String(Math.max(0, n)).padStart(3, '0')

  return (
    <div className="mines">
      <div className="score">
        <output aria-label="Mines left">{pad(MINES - cells.filter((c) => c.flag).length)}</output>
        <button className="btn" onClick={reset}>New game</button>
        <output aria-label="Seconds">{pad(secs)}</output>
      </div>
      <div className="board" onContextMenu={(e) => e.preventDefault()}>
        {cells.map((c, i) => {
          const show = c.open || (lost && c.mine)
          return (
            <button key={i} className={`cell n${c.near} ${show ? 'open' : ''} ${c.open && c.mine ? 'hit' : ''}`}
              aria-label={`Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}, ${c.flag ? 'flagged' : show ? (c.mine ? 'mine' : `${c.near} nearby`) : 'covered'}`}
              onClick={() => press(i)} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); flag(i) }}>
              {show ? (c.mine ? '✹' : c.near || '') : c.flag ? '⚑' : ''}
            </button>
          )
        })}
      </div>
      <label className="check"><input type="checkbox" checked={flagging} onChange={(e) => setFlagging(e.target.checked)} />Place flags (or right-click)</label>
      <p role="status">{won ? `Cleared in ${secs} seconds.` : lost ? 'That was a mine.' : ''}</p>
    </div>
  )
}
