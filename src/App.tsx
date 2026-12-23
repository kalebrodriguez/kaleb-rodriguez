import { useSyncExternalStore } from 'react'
import { ResumeDoc } from './apps/Resume'
import { Desktop } from './os/Desktop'
import { OsProvider } from './os/store'
import { PlainView } from './PlainView'

const subscribe = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  if (hash === '#plain') return <PlainView />
  // Used to print public/Kaleb_Rodriguez_Resume.pdf (open #resume, then print to PDF).
  if (hash === '#resume') return <ResumeDoc />
  return <OsProvider><Desktop /></OsProvider>
}
