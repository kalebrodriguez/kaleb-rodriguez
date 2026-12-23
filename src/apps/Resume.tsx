import { awards, certifications, education, experience, leadership, profile, projects, research, skills, type ExperienceItem } from '../data/content'

export const RESUME_PDF = `${import.meta.env.BASE_URL}Kaleb_Rodriguez_Resume.pdf`

const Roles = ({ items }: { items: ExperienceItem[] }) => items.map((e) => (
  <div className="entry" key={e.id}>
    <h3><span>{e.org}</span><time>{e.period}</time></h3>
    <p><i>{e.role}.</i> {e.detail}</p>
  </div>
))

export function ResumeDoc() {
  return (
    <article className="resume-doc">
      <header>
        <h1>{profile.name}</h1>
        <p>{profile.location} | <a href={`mailto:${profile.email}`}>{profile.email}</a> | <a href="https://kaleb-rodriguez.tech">kaleb-rodriguez.tech</a> | <a href={profile.github}>github.com/kalebrodriguez</a></p>
      </header>
      <h2>Education</h2>
      {education.map((e) => <div className="entry" key={e.org}><h3><span>{e.org}</span><time>{e.period}</time></h3><p>{e.detail}</p></div>)}
      <h2>Research and experience</h2>
      <Roles items={experience} />
      <h2>Publications and studies</h2>
      <ul>{research.map((r) => <li key={r.id}><b>{r.title}{r.title.endsWith('?') ? '' : '.'}</b> {r.plain} {r.link && <a href={r.link}>{r.link.replace('https://', '')}</a>}</li>)}</ul>
      <h2>Projects</h2>
      <ul>{projects.map((p) => <li key={p.id}><b>{p.name}.</b> {p.summary}</li>)}</ul>
      <h2>Leadership and service</h2>
      <Roles items={leadership} />
      <h2>Awards</h2>
      <ul className="two">{awards.map((a) => <li key={a}>{a}</li>)}</ul>
      <h2>Skills and certifications</h2>
      {Object.entries(skills).map(([k, v]) => <p key={k}><b>{k}:</b> {v.join(', ')}</p>)}
      <p><b>Certifications:</b> {certifications.join('; ')}</p>
    </article>
  )
}

export function ResumeApp() {
  return (
    <div className="resume">
      <div className="toolbar"><a className="btn" href={RESUME_PDF} download>Download PDF</a><a className="btn" href={RESUME_PDF} target="_blank" rel="noreferrer">Open in new tab</a></div>
      <div className="view" tabIndex={0} role="region" aria-label="Resume"><ResumeDoc /></div>
    </div>
  )
}
