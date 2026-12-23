import { FileIcon } from '../os/FileIcon'
import { children, create, emptyTrash, HOME, labelOf, pathOf, TRASH, uniqueName } from '../os/fs'
import { newId, trashName, useOs, type Win } from '../os/store'

export function Files({ win }: { win: Win }) {
  const { s, go, openNode } = useOs()
  const id = win.arg ?? HOME
  const bin = trashName(s.prefs.look)
  const dir = s.nodes[id]
  if (!dir) return <p className="empty">This folder was deleted.</p>
  const items = children(s.nodes, id).filter((n) => n.id !== TRASH)
  const trash = id === TRASH
  const canAdd = !trash && (!dir.locked || id === HOME)
  const add = (kind: 'dir' | 'text') => {
    const nid = newId()
    go({ t: 'nodes', fn: (n) => create(n, nid, id, kind, uniqueName(n, id, kind === 'dir' ? 'New folder' : 'untitled.txt')) })
    go({ t: 'rename', id: nid })
  }
  const up = dir.parent && dir.parent !== 'users' && dir.parent !== 'root' ? dir.parent : null
  const actions = trash
    ? <button className="btn" disabled={!items.length} onClick={() => go({ t: 'nodes', fn: emptyTrash })}>Empty {bin}</button>
    : <><button className="btn" disabled={!canAdd} onClick={() => add('dir')}>New folder</button><button className="btn" disabled={!canAdd} onClick={() => add('text')}>New text file</button></>

  return (
    <div className="files">
      <div className="toolbar">
        <button className="btn" disabled={!up} onClick={() => up && openNode(up)}>Up</button>
        <output className="path">{pathOf(s.nodes, id)}</output>
      </div>
      <div className="split">
        <aside>
          <section><h3>{trash ? `${bin} tasks` : 'Folder tasks'}</h3><div>{actions}</div></section>
          <section><h3>Other places</h3><div>
            {[HOME, 'd-research', 'd-projects', 'd-apps', TRASH].filter((p) => p !== id && s.nodes[p]).map((p) => <button key={p} className="btn" onClick={() => openNode(p)}>{p === HOME ? 'Home' : p === TRASH ? bin : labelOf(s.nodes[p])}</button>)}
          </div></section>
        </aside>
        <div className="grid" data-drop={id}>
          {items.map((n) => <FileIcon key={n.id} node={n} />)}
          {!items.length && <p className="empty">{trash ? `The ${bin} is empty. Drag something here to throw it away.` : 'This folder is empty.'}</p>}
        </div>
      </div>
      <div className="status">{items.length} {items.length === 1 ? 'item' : 'items'}{trash && items.length > 0 && '. Right-click an item to put it back.'}</div>
    </div>
  )
}
