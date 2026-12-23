import { useState, type FormEvent } from 'react'
import { guestbook, profile } from '../data/content'

/** Notes arrive by email. Kaleb adds the ones he approves to `guestbook` in content.ts. */
export function Guestbook() {
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  function sign(e: FormEvent) {
    e.preventDefault()
    const body = `${note.trim()}\n\nSigned: ${name.trim()}`
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Guestbook')}&body=${encodeURIComponent(body)}`
    setSent(true)
  }
  return (
    <div className="guestbook">
      <div className="view">
        {guestbook.map((g) => <blockquote key={`${g.name}${g.date}`}><p>{g.note}</p><footer>{g.name}, {g.date}</footer></blockquote>)}
        {!guestbook.length && <p className="empty">No one has signed yet. The first line is yours.</p>}
      </div>
      <form onSubmit={sign}>
        <label><span>Name</span><input required maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label><span>Note</span><textarea required maxLength={400} rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="toolbar">
          <button className="btn" type="submit">Sign by email</button>
          <span role="status">{sent ? 'Your email app should be open. Press send there to finish.' : 'I read every note before it appears here.'}</span>
        </div>
      </form>
    </div>
  )
}
