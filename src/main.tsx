import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/geist-mono'
import '@fontsource/anton'
import '@fontsource/permanent-marker'
import '@fontsource/dela-gothic-one/japanese-400.css'
import '@fontsource/dela-gothic-one/latin-400.css'
import './styles/index.css'
import './styles/psycho.css'
import App from './App'
import { scrollToSection, setFinish } from './core/state'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

console.log(
  '%c SYSTEM//SAAD \n%c You opened the console. Of course you did. Hire me: commission() · change the sky: finish("obsidian" | "neon" | "titanium")',
  'font: 700 13px/1.8 ui-monospace, monospace; color: #ffe14d; background: #e3170a; padding: 4px 10px;',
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
