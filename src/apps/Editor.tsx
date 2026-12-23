import { useState } from 'react'
import { create, HOME } from '../os/fs'
import { newId, useOs, type Win } from '../os/store'

export function Editor({ win }: { win: Win }) {
  const { s, go } = useOs()
  const file = win.arg ? s.nodes[win.arg] : undefined
  const [draft, setDraft] = useState('')
  if (win.arg && !file) return <p className="empty">This file was deleted.</p>
  const text = file ? file.content ?? '' : draft

  function save() {
    const id = newId()
    go({ t: 'nodes', fn: (n) => create(n, id, HOME, 'text', 'untitled.txt', draft) })
    go({ t: 'win', id: win.id, patch: { arg: id } })
  }
  return (
    <div className="editor">
      <div className="toolbar">
        {file ? <span>{file.locked ? 'This file is read-only.' : 'Saved in this browser as you type.'}</span> : <button className="btn" onClick={save}>Save to desktop</button>}
      </div>
      <textarea aria-label="File contents" value={text} readOnly={file?.locked}
        onChange={(e) => { const v = e.target.value; if (file) go({ t: 'nodes', fn: (n) => (n[file.id] ? { ...n, [file.id]: { ...n[file.id], content: v } } : n) }); else setDraft(v) }} />
      <div className="status">{text.split('\n').length} lines, {text.length} characters</div>
    </div>
  )
}
