import {
  awards, certifications, education, experience, focusAreas, leadership, posters, profile, projects,
  research, skills, statusLabels, updates, type DetailLink, type ExperienceItem, type Poster,
} from '../data/content'

/** One browsable document. The browser renders it as a page, the terminal as text. */
export type Page = {
  path: string
  title: string
  meta?: string
  paras: string[]
  bullets?: string[]
  image?: { src: string; alt: string; portrait?: boolean }
  links?: DetailLink[]
  /** The poster for this page, if there is one. */
  poster?: Poster
  groups?: { title: string; items: string[] }[]
  index?: { title: string; entries: { path?: string; href?: string; title: string; blurb: string }[] }
}

const commas = (s: string) => s.replaceAll(' · ', ', ')

const roles = (dir: string, items: ExperienceItem[]): Page[] =>
  items.map((e) => ({
    path: `${dir}/${e.id}`,
    title: e.org,
    meta: `${e.role}, ${e.period}`,
    paras: [e.note, e.detail],
    bullets: e.highlights,
    links: e.links,
  }))

const projectPages: Page[] = projects.map((p) => ({
  path: `projects/${p.id}`,
  title: p.name,
  meta: `${commas(p.kind)}. ${statusLabels[p.status] ?? p.status}.`,
  paras: [p.summary, p.detail],
  bullets: p.highlights,
  image: p.image,
  groups: [{ title: 'Built with', items: p.stack }],
  links: p.links,
}))

const researchPages: Page[] = research.map((r) => ({
  path: `research/${r.id}`,
  title: r.title,
  meta: `${commas(r.meta ?? r.org)}. ${statusLabels[r.status] ?? r.status}.`,
  paras: [r.plain, r.detail],
  bullets: r.highlights,
  image: r.image,
  poster: posters.find((p) => p.id === r.id),
  links: r.links,
}))

const listing = (path: string, title: string, intro: string, kids: Page[]): Page => ({
  path,
  title,
  paras: [intro],
  index: { title: '', entries: kids.map((k) => ({ path: k.path, title: k.title, blurb: k.paras[0] })) },
})

const experiencePages = roles('experience', experience)
const leadershipPages = roles('leadership', leadership)

const home: Page = {
  path: 'home',
  title: profile.name,
  meta: profile.tagline,
  paras: [profile.intro],
  image: { ...profile.photo, portrait: true },
  index: {
    title: 'Start here',
    entries: [
      { path: 'research', title: 'Research', blurb: 'Parkinson’s, dementia, peptides, and health claims' },
      { path: 'projects', title: 'Projects', blurb: 'Apps and tools you can open' },
      { path: 'experience', title: 'Experience', blurb: 'Labs, internships, and the hospital' },
      { path: 'leadership', title: 'Leadership', blurb: 'Back on Track, UOTY, and soccer' },
    ],
  },
  groups: [{ title: 'What I work on', items: focusAreas.map((f) => `${f.label}: ${f.detail}`) }],
}

const news: Page = {
  path: 'news',
  title: 'What’s new',
  paras: [],
  index: { title: '', entries: updates.map((u) => ({ href: u.href, title: u.title, blurb: `${u.source}, ${u.date}` })) },
}

export const pages: Page[] = [
  home,
  listing('research', 'Research', 'Questions I have worked on, alone and with labs.', researchPages),
  ...researchPages,
  listing('projects', 'Projects', 'Things I have built, most with a live version or public code.', projectPages),
  ...projectPages,
  listing('experience', 'Experience', 'Labs, internships, and volunteering.', experiencePages),
  ...experiencePages,
  listing('leadership', 'Leadership', 'Groups I have started or led.', leadershipPages),
  ...leadershipPages,
  {
    path: 'awards',
    title: 'Awards and certifications',
    paras: [],
    groups: [{ title: 'Awards', items: awards }, { title: 'Certifications', items: certifications }],
  },
  {
    path: 'skills',
    title: 'Skills and education',
    paras: [],
    groups: [
      ...education.map((e) => ({ title: e.org, items: [e.detail, e.period] })),
      ...Object.entries(skills).map(([title, items]) => ({ title, items })),
    ],
  },
  news,
]

const byPath = new Map(pages.map((p) => [p.path, p]))

export const normalizePath = (raw: string) =>
  raw.trim().replace(/^(https?:\/\/)?(www\.)?kaleb-rodriguez\.tech/i, '').replace(/^\/+|\/+$/g, '').toLowerCase() || 'home'

export const getPage = (path: string) => byPath.get(normalizePath(path))

export function pageText(p: Page): string {
  const out: string[] = [p.title, '='.repeat(Math.min(p.title.length, 72))]
  if (p.meta) out.push(p.meta)
  for (const x of p.paras) out.push('', x)
  if (p.bullets?.length) out.push('', ...p.bullets.map((b) => `  * ${b}`))
  for (const g of p.groups ?? []) out.push('', g.title, ...g.items.map((i) => `  * ${i}`))
  if (p.index?.entries.length) out.push('', ...p.index.entries.map((e) => `  - ${e.title}: ${e.blurb}`))
  if (p.poster) out.push('', `  Poster: https://kaleb-rodriguez.tech${p.poster.pdf}`)
  if (p.links?.length) out.push('', ...p.links.map((l) => `  ${l.label}: ${l.href}`))
  return out.join('\n')
}
