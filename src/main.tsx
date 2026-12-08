import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/bodoni-moda/opsz-italic.css'
import './styles/index.css'
import App from './App'
import { scrollToSection, setFinish } from './core/state'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

console.log(
  '%c SAAD BHALIL — CARBON ATELIER \n%c Systems Architect & Growth Engineer · Zero UI Kits · WebGL2 Liquid Monolith \n Run commission() or finish("neon" | "obsidian" | "titanium") in console.',
  'font: 700 13px/1.8 ui-monospace, monospace; color: #e5c07b; background: #0e1015; padding: 4px 10px;',
  'font: 400 12px/1.7 ui-monospace, monospace; color: #9ea3af;',
)

const win = window as unknown as {
  commission: () => string
  finish: (mode: 'obsidian' | 'neon' | 'titanium') => string
}
win.commission = () => {
  scrollToSection('concierge')
  return '→ Scrolling to Commission Concierge.'
}
win.finish = (mode) => {
  setFinish(mode)
  return `→ Material finish set to ${mode}.`
}
