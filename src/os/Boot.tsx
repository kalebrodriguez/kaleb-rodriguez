import { useEffect, useState } from 'react'
import { profile, projects, research } from '../data/content'
import type { Look } from './shell'

const LOG = [
  'KalebOS Release 4.1 Version tampa-bay 32-bit',
  'mem = 65536K (0x4000000)',
  'cpu0: one high-school senior, running at full speed',
  'net0: usf.edu, ufl.edu, hccfl.edu',
  `checking /research ... ${research.length} studies, clean`,
  `checking /projects ... ${projects.length} projects, clean`,
  'mounting /home/kaleb',
  'starting window manager',
]

export function Boot({ look, done }: { look: Look; done: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const t = look === 'unix'
      ? setTimeout(() => (n < LOG.length ? setN(n + 1) : done()), n < LOG.length ? 170 : 450)
      : setTimeout(done, 2100)
    return () => clearTimeout(t)
  }, [n, look, done])
  useEffect(() => {
    addEventListener('keydown', done)
    return () => removeEventListener('keydown', done)
  }, [done])

  return (
    <div className={`boot boot-${look}`} onPointerDown={done}>
      {look === 'unix' ? <pre>{LOG.slice(0, n).join('\n')}<i /></pre> : (
        <div><b>{profile.name}</b><span className="bar"><i /></span></div>
      )}
      <button onClick={done}>Skip</button>
    </div>
  )
}
