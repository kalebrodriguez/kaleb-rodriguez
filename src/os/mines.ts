export const SIZE = 9
export const MINES = 10
export type Cell = { mine: boolean; near: number; open: boolean; flag: boolean }

export const blank = (): Cell[] => Array.from({ length: SIZE * SIZE }, () => ({ mine: false, near: 0, open: false, flag: false }))

export function neighbors(i: number): number[] {
  const x = i % SIZE, y = Math.floor(i / SIZE)
  const out: number[] = []
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const nx = x + dx, ny = y + dy
    if ((dx || dy) && nx >= 0 && ny >= 0 && nx < SIZE && ny < SIZE) out.push(ny * SIZE + nx)
  }
  return out
}

/** Places mines after the first click so that it always opens a clear area. */
export function deal(cells: Cell[], safe: number, rnd: () => number = Math.random): Cell[] {
  const keep = new Set([safe, ...neighbors(safe)])
  const spots = cells.map((_, i) => i).filter((i) => !keep.has(i))
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]]
  }
  const mines = new Set(spots.slice(0, MINES))
  return cells.map((c, i) => ({ ...c, mine: mines.has(i), near: neighbors(i).filter((n) => mines.has(n)).length }))
}

export function dig(cells: Cell[], at: number): Cell[] {
  const next = cells.map((c) => ({ ...c }))
  const queue = [at]
  while (queue.length) {
    const i = queue.pop()!
    const c = next[i]
    if (c.open || c.flag) continue
    c.open = true
    if (!c.mine && c.near === 0) queue.push(...neighbors(i))
  }
  return next
}

export const isLost = (cells: Cell[]) => cells.some((c) => c.open && c.mine)
export const isWon = (cells: Cell[]) => cells.some((c) => c.mine) && cells.every((c) => c.open !== c.mine)
