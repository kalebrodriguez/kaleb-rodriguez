import type { MouseEvent } from 'react'
import type { Page } from '../os/pages'

/** Renders a page. `go` handles links inside the site; without it they become anchors. */
export function PageView({ page, go, openPoster, level = 1 }: { page: Page; go?: (path: string) => void; openPoster?: (id: string) => void; level?: 1 | 2 | 3 }) {
  const H = `h${level}` as 'h1'
  const Sub = `h${level + 1}` as 'h2'
  const link = (path: string) => ({
    href: `#${path}`,
    onClick: go ? (e: MouseEvent) => { e.preventDefault(); go(path) } : undefined,
  })
  return (
    <article className="page" id={go ? undefined : page.path}>
      {page.image?.portrait && <img className="portrait" src={page.image.src} alt={page.image.alt} width="150" height="150" />}
      <H>{page.title}</H>
      {page.meta && <p className="meta">{page.meta}</p>}
      {page.paras.map((p) => <p key={p}>{p}</p>)}
      {page.image && !page.image.portrait && <img className="figure" loading="lazy" src={page.image.src} alt={page.image.alt} />}
      {!!page.bullets?.length && <ul>{page.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
      {page.poster && (openPoster
        ? <p><button className="btn" onClick={() => openPoster(page.poster!.id)}>View the poster</button></p>
        : <p><a href={page.poster.pdf}>View the poster (PDF)</a></p>)}
      {!!page.links?.length && <p className="links">{page.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}</p>}
      {page.index && (
        <>
          {page.index.title && <Sub>{page.index.title}</Sub>}
          <dl>
            {page.index.entries.map((e) => (
              <div key={e.title}>
                <dt>{e.path ? <a {...link(e.path)}>{e.title}</a> : e.href ? <a href={e.href} target="_blank" rel="noreferrer">{e.title}</a> : e.title}</dt>
                <dd>{e.blurb}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {page.groups?.map((g) => <section key={g.title}><Sub>{g.title}</Sub><ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul></section>)}
    </article>
  )
}
