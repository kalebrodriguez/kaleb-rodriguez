import { useState, type FormEvent } from 'react'
import { profile } from '../data/content'

export function Mail() {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [copied, setCopied] = useState(false)
  function send(e: FormEvent) {
    e.preventDefault()
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }
  return (
    <form className="mail" onSubmit={send}>
      <div className="toolbar">
        <button className="btn" type="submit">Open in my email app</button>
        <button className="btn" type="button" onClick={() => navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy address'}</button>
      </div>
      <label><span>To</span><output>{profile.email}</output></label>
      <label><span>Subject</span><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Research, a project, or just hello" /></label>
      <textarea aria-label="Message" value={body} onChange={(e) => setBody(e.target.value)} />
      <p className="elsewhere">Also on <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a> and <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></p>
    </form>
  )
}
