import type { Win } from '../os/store'
import { Browser } from './Browser'
import { Editor } from './Editor'
import { Files } from './Files'
import { Mail } from './Mail'
import { Mines } from './Mines'
import { Paint } from './Paint'
import { ResumeApp } from './Resume'
import { Style } from './Style'
import { Terminal } from './Terminal'

export function AppView({ win }: { win: Win }) {
  switch (win.app) {
    case 'browser': return <Browser win={win} />
    case 'files': return <Files win={win} />
    case 'terminal': return <Terminal win={win} />
    case 'editor': return <Editor win={win} />
    case 'paint': return <Paint />
    case 'mines': return <Mines />
    case 'mail': return <Mail />
    case 'style': return <Style />
    case 'resume': return <ResumeApp />
  }
}
