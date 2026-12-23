import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { HOME } from '../os/fs'
import { complete, promptFor, run } from '../os/shell'
import { newId, useOs, type Win } from '../os/store'

export function Terminal({ win }: { win: Win }) {
  const { s, go, openNode } = useOs()
  const ask = (line: string, history: string[], cwd: string) => run(line, { nodes: s.nodes, cwd, history, look: s.prefs.look, newId })
  const [cwd, setCwd] = useState(HOME)
  const [past, setPast] = useState<string[]>([])
  const [at, setAt] = useState(0)
  const [line, setLine] = useState('')
  const [log, setLog] = useState(() => [{ prompt: promptFor(s.nodes, HOME), line: 'neofetch', out: ask('neofetch', [], HOME).out }, { prompt: '', line: '', out: s.nodes.motd.content! }])
  const input = useRef<HTMLInputElement>(null)
  const end = useRef<HTMLLabelElement>(null)
  const prompt = promptFor(s.nodes, cwd)

  useEffect(() => { end.current?.parentElement?.scrollTo(0, 1e9) }, [log])

  function submit() {
    const history = line.trim() ? [...past, line] : past
    const r = ask(line, history, cwd)
    setPast(history); setAt(history.length); setLine('')
    setLog(r.clear ? [] : [...log, { prompt, line, out: r.out }].slice(-200))
    if (r.cwd) setCwd(r.cwd)
    if (r.nodes) { const next = r.nodes; go({ t: 'nodes', fn: () => next }) }
    if (r.look) go({ t: 'look', look: r.look })
    if (r.open) openNode(r.open)
    if (r.exit) go({ t: 'close', id: win.id })
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') submit()
    else if (e.key === 'Tab' && !e.shiftKey && line) { e.preventDefault(); setLine(complete(line, s.nodes, cwd)) }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const i = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)))
      setAt(i); setLine(past[i] ?? '')
    } else if (e.ctrlKey && e.key === 'l') { e.preventDefault(); setLog([]) }
    else if (e.ctrlKey && e.key === 'c') { setLog([...log, { prompt, line: `${line}^C`, out: '' }]); setLine('') }
  }

  return (
    <div className="term" onClick={() => { if (!getSelection()?.toString()) input.current?.focus({ preventScroll: true }) }}>
      <div role="log">
        {log.map((l, i) => <div key={i}>{l.prompt && <div><b>{l.prompt}</b> {l.line}</div>}{l.out && <pre>{l.out}</pre>}</div>)}
      </div>
      <label ref={end}><b>{prompt}</b>&nbsp;<input ref={input} aria-label="Command" value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={onKeyDown} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off" /></label>
    </div>
  )
}
