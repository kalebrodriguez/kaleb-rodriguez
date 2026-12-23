import { useState } from 'react'
import type { Look } from '../os/shell'
import { useOs } from '../os/store'

const PALETTES: Record<Look, [string, string, string[]][]> = {
  unix: [['bay', 'Bay', ['#aeb2c3', '#a8446f', '#3f7c85']], ['mangrove', 'Mangrove', ['#b7bda8', '#3d6b4f', '#5b7355']], ['sandstone', 'Sandstone', ['#c9bda8', '#8a4b2a', '#6d7f8c']], ['midnight', 'Midnight', ['#9a9fb3', '#3b4a8c', '#2b3145']]],
  xp: [['blue', 'Blue', ['#0a5be0', '#d6dff7', '#3c9a2f']], ['olive', 'Olive', ['#8a9a5b', '#e6ead2', '#b5651d']], ['silver', 'Silver', ['#8b8ea6', '#e8e8f0', '#3c9a2f']]],
}
const WALLS: Record<Look, [string, string][]> = {
  unix: [['neurons', 'Neurons'], ['weave', 'Weave'], ['plain', 'Plain color']],
  xp: [['day', 'Tampa Bay, day'], ['dusk', 'Tampa Bay, dusk'], ['plain', 'Plain color']],
}

export function Style() {
  const { s, go } = useOs()
  const [sure, setSure] = useState(false)
  const { look, palette, wallpaper } = s.prefs
  return (
    <div className="style">
      <fieldset><legend>Desktop look</legend>
        {(['unix', 'xp'] as Look[]).map((l) => (
          <label key={l}><input type="radio" name="look" checked={look === l} onChange={() => go({ t: 'look', look: l })} />{l === 'unix' ? 'Unix, early 90s' : 'XP, 2001'}</label>
        ))}
      </fieldset>
      <fieldset><legend>Colors</legend>
        {PALETTES[look].map(([id, name, chips]) => (
          <label key={id}><input type="radio" name="palette" checked={palette[look] === id} onChange={() => go({ t: 'style', key: 'palette', value: id })} />{name}
            <span className="chips">{chips.map((c) => <i key={c} style={{ background: c }} />)}</span></label>
        ))}
      </fieldset>
      <fieldset><legend>Wallpaper</legend>
        {WALLS[look].map(([id, name]) => (
          <label key={id}><input type="radio" name="wall" checked={wallpaper[look] === id} onChange={() => go({ t: 'style', key: 'wallpaper', value: id })} />{name}</label>
        ))}
      </fieldset>
      <div className="row">
        {sure
          ? <><span>Delete your files and restore the originals?</span><button className="btn" onClick={() => { go({ t: 'reset' }); setSure(false) }}>Reset desktop</button><button className="btn" onClick={() => setSure(false)}>Cancel</button></>
          : <button className="btn" onClick={() => setSure(true)}>Reset desktop</button>}
      </div>
    </div>
  )
}
