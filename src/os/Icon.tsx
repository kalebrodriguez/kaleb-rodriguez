import type { ReactNode } from 'react'
import { useOs, type IconName } from './store'

/** Every icon is drawn once; the look decides between flat ink and glossy gradients. */
const G: Record<string, [string, string, string]> = {
  // name: [flat, gradient top, gradient bottom]
  yellow: ['#e2c15c', '#fff0a8', '#eeb63a'],
  yellow2: ['#c39f3e', '#ffd968', '#d99720'],
  paper: ['#f4f2ea', '#ffffff', '#dfe8f5'],
  blue: ['#4a6fa5', '#7db5f5', '#2459bd'],
  gray: ['#a9adba', '#eef1f6', '#a3adbd'],
  dark: ['#22303c', '#4d5866', '#0c1218'],
  green: ['#4f9a6b', '#9be07f', '#359a2d'],
  red: ['#b24d5e', '#ff9a7d', '#d03a22'],
  skin: ['#8a5a3c', '#a9714d', '#7d4f33'],
  pink: ['#c987a6', '#f7b8d4', '#cf6a9d'],
}

export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(G).map(([k, [, a, b]]) => (
          <linearGradient key={k} id={`g-${k}`} x1="0" y1="0" x2="0.5" y2="1">
            <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
    </svg>
  )
}

const draw: Record<IconName, (c: (n: string) => string) => ReactNode> = {
  folder: (c) => <><path d="M3 9h10l3 3h13v15H3z" fill={c('yellow2')} /><path d="M3 14h26v13H3z" fill={c('yellow')} /></>,
  files: (c) => draw.folder(c),
  page: (c) => <><path d="M7 3h13l6 6v20H7z" fill={c('paper')} /><path d="M20 3v6h6" fill={c('gray')} /><circle cx="16" cy="18" r="6" fill={c('blue')} /><path d="M10 18h12M16 12c-4 4-4 8 0 12M16 12c4 4 4 8 0 12" fill="none" stroke="#fff" strokeWidth="1" /></>,
  text: (c) => <><path d="M7 3h13l6 6v20H7z" fill={c('paper')} /><path d="M20 3v6h6" fill={c('gray')} /><path d="M11 13h11M11 17h11M11 21h11M11 25h6" fill="none" /></>,
  editor: (c) => <><path d="M5 6h19v23H5z" fill={c('paper')} /><path d="M9 12h11M9 16h11M9 20h7" fill="none" /><path d="M27 3l3 3-12 15-4 2 1-5z" fill={c('red')} /></>,
  resume: (c) => <><path d="M6 3h20v26H6z" fill={c('paper')} /><circle cx="12" cy="10" r="3" fill={c('skin')} /><path d="M17 8h6M17 12h6M9 18h14M9 22h14M9 26h9" fill="none" /></>,
  terminal: (c) => <><path d="M3 5h26v19H3z" fill={c('gray')} /><path d="M6 8h20v13H6z" fill={c('dark')} /><path d="M9 11l4 3-4 3M15 17h6" fill="none" stroke="#9ff0b0" strokeWidth="1.8" /><path d="M10 24h12v4H10z" fill={c('gray')} /></>,
  browser: (c) => <><circle cx="16" cy="16" r="13" fill={c('blue')} /><path d="M16 16L7 8M16 16l9-9M16 16L5 19M16 16l11 4M16 16l-3 12" fill="none" stroke="#fff" strokeWidth="2" /><circle cx="16" cy="16" r="4.5" fill={c('pink')} /></>,
  mail: (c) => <><path d="M3 8h26v18H3z" fill={c('paper')} /><path d="M3 8l13 10L29 8" fill={c('gray')} /></>,
  paint: (c) => <><path d="M16 4c9 0 13 6 13 11 0 6-6 4-8 6s1 7-5 7C8 28 3 22 3 16S8 4 16 4z" fill={c('yellow')} /><circle cx="10" cy="13" r="2.4" fill={c('red')} /><circle cx="17" cy="9.5" r="2.4" fill={c('blue')} /><circle cx="23" cy="14" r="2.4" fill={c('green')} /></>,
  mines: (c) => <><path d="M16 3v26M3 16h26M7 7l18 18M25 7L7 25" fill="none" strokeWidth="2" /><circle cx="16" cy="16" r="8.5" fill={c('dark')} /><circle cx="13" cy="13" r="2" fill="#fff" stroke="none" /></>,
  style: (c) => <><path d="M4 4h17v24H4z" fill={c('gray')} /><path d="M7 7h11v5H7z" fill={c('red')} /><path d="M7 13.500h11v5H7z" fill={c('green')} /><path d="M7 20h11v5H7z" fill={c('blue')} /><path d="M24 4h4v15h-4z" fill={c('yellow')} /><path d="M23 19h6v9h-6z" fill={c('dark')} /></>,
  posters: (c) => <><path d="M16 22L8 30M16 22l8 8M16 20v10" fill="none" strokeWidth="2" /><path d="M3 4h26v19H3z" fill={c('paper')} /><path d="M3 4h26v5H3z" fill={c('blue')} /><path d="M6 13h8M6 16h8M6 19h6" fill="none" /><path d="M17 12h9v8h-9z" fill={c('green')} /></>,
  guestbook: (c) => <><path d="M3 7c5-2 9-2 13 1v19c-4-3-8-3-13-1z" fill={c('paper')} /><path d="M29 7c-5-2-9-2-13 1v19c4-3 8-3 13-1z" fill={c('paper')} /><path d="M6 12c3-1 5-1 7 0M6 16c3-1 5-1 7 0M19 12c2-1 4-1 7 0" fill="none" /><path d="M29 12l2 2-9 9-3 1 1-3z" fill={c('red')} /></>,
  trash: (c) => <><path d="M7 10h18l-2 19H9z" fill={c('gray')} /><path d="M5 7h22v3H5zM13 4h6v3h-6z" fill={c('gray')} /><path d="M12 14l1 11M16 14v11M20 14l-1 11" fill="none" /></>,
  trashFull: (c) => <><path d="M8 10l3-7 6 3 5-3 2 7z" fill={c('paper')} /><path d="M7 10h18l-2 19H9z" fill={c('gray')} /><path d="M12 14l1 11M16 14v11M20 14l-1 11" fill="none" /></>,
  user: (c) => <><path d="M5 29c0-8 5-11 11-11s11 3 11 11z" fill={c('blue')} /><circle cx="16" cy="11" r="7" fill={c('skin')} /></>,
  computer: (c) => <><path d="M4 4h24v18H4z" fill={c('gray')} /><path d="M7 7h18v12H7z" fill={c('blue')} /><path d="M2 24h28v5H2z" fill={c('gray')} /></>,
}

export function Icon({ name, size = 32 }: { name: IconName; size?: number }) {
  const unix = useOs().s.prefs.look === 'unix'
  const color = (n: string) => (unix ? G[n][0] : `url(#g-${n})`)
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"
      stroke={unix ? '#10141c' : '#34496b'} strokeWidth={unix ? 1.4 : 0.9} strokeLinejoin={unix ? 'miter' : 'round'} strokeLinecap="round">
      {draw[name](color)}
    </svg>
  )
}
