import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/reem-kufi'
import './styles/tokens.css'
import './styles/base.css'
import './styles/shell.css'
import './styles/sections.css'
import './styles/systems.css'
import './styles/ornament.css'
import App from './App'
import { scrollToId } from './lib/scroll'
import { ui } from './lib/store'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

const s = 'font: 600 12px/1.65 ui-monospace, monospace;'
console.log(
  '%c┌─ SAAD.SYS // NEON CARBON MK.IV ──────────────────────┐\n│ Respect for opening DevTools. Zero UI kits inside.   │\n│ WebGL2 SDF-64 · 09 Live Systems · Web Audio Synth    │\n│ Run  hire()  or  overclock()  right here.            │\n└──────────────────────────────────────────────────────┘',
  s + 'color:#c8ff00;background:#060709;padding:8px 12px;',
)

;(window as unknown as { hire: () => string; overclock: () => string }).hire = () => {
  scrollToId('contact')
  return '→ Routing to commission brief. High-signal move.'
}
;(window as unknown as { overclock: () => string }).overclock = () => {
  ui.set({ overclock: true, blueprint: false })
  return '→ THERMAL OVERCLOCK // 142% ENGAGED.'
}
