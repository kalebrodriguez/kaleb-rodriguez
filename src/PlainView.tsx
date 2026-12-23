import { useEffect } from 'react'
import { PageView } from './apps/PageView'
import { RESUME_PDF } from './apps/Resume'
import { profile } from './data/content'
import { pages, type Page } from './os/pages'

const TOP = ['research', 'projects', 'experience', 'leadership', 'awards', 'skills']

/** Everything on one page, for people in a hurry, screen readers, and printing. */
export function PlainView() {
  useEffect(() => { scrollTo(0, 0) }, [])
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView()
  const home = pages[0]
  return (
    <div className="plain">
      <nav>
        <a href="#desktop">Back to the desktop</a>
        {TOP.map((t) => <button key={t} onClick={() => jump(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
        <a href={RESUME_PDF}>Resume (PDF)</a>
      </nav>
      <main>
        <PageView page={{ ...home, index: undefined } as Page} />
        <p><a href={`mailto:${profile.email}`}>{profile.email}</a>, <a href={profile.linkedin}>LinkedIn</a>, <a href={profile.github}>GitHub</a></p>
        {TOP.map((t) => {
          const kids = pages.filter((p) => p.path.startsWith(`${t}/`))
          const page = pages.find((p) => p.path === t)!
          return (
            <div key={t} className="chapter">
              <PageView page={kids.length ? { ...page, index: undefined } : page} level={2} />
              {kids.map((k) => <PageView key={k.path} page={k} level={3} />)}
            </div>
          )
        })}
      </main>
    </div>
  )
}
