import { SAAD } from '../data/portfolio'
import {
  appStore,
  classifyVisitorPersona,
  computeIntentScore,
  resetTelemetry,
  scrollToSection,
  setFinish,
  toggleOrbitMode,
  toggleOverdrive,
  togglePsycho,
  toggleSalesXray,
  useStore,
} from '../core/state'
import { acoustic } from '../core/sound'

interface BuildStats {
  js: number
  jsGz: number
  css: number
  cssGz: number
  chunks: number
}

const RAW_STATS: string = (globalThis as unknown as { __sbStats?: string }).__sbStats ?? '__SB_BUILD_STATS__'
let BUILD: BuildStats | null = null
try {
  BUILD = RAW_STATS.startsWith('{') ? (JSON.parse(RAW_STATS) as BuildStats) : null
} catch {
  BUILD = null
}

function fmtKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`
}

function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function FooterSection() {
  const elapsed = useStore(appStore, (s) => s.elapsedSec)
  const maxScroll = useStore(appStore, (s) => s.maxScrollPct)
  const interactions = useStore(appStore, (s) => s.interactions)
  const labs = useStore(appStore, (s) => s.labsExplored.length)
  const salesXray = useStore(appStore, (s) => s.salesXray)
  const finish = useStore(appStore, (s) => s.finish)

  const snap = appStore.get()
  const intentScore = computeIntentScore(snap)
  const persona = classifyVisitorPersona(snap)

  return (
    <footer className="footer-section" id="colophon" data-world-hit>
      <div className="container">
        {/* Transparent On-Device Telemetry Mirror — proves behavioral lead scoring without creepy pixels */}
        <div className="telemetry-mirror">
          <div className="telemetry-mirror__head">
            <div>
              <span className="telemetry-mirror__kicker">ON-DEVICE BUYER TELEMETRY MIRROR · 0 COOKIES · 0 NETWORK CALLS</span>
              <p>
                Look at how accurately this page profiled your buying intent purely from local interaction physics — the
                exact first-party attribution architecture I wire into client products.
              </p>
            </div>
            <button type="button" id="reset-telemetry-btn" className="btn-luxe btn-luxe--ghost btn-luxe--sm" onClick={resetTelemetry}>
              Wipe Local State
            </button>
          </div>

          <div className="telemetry-mirror__grid">
            <div>
              <span>Inferred Buyer Persona</span>
              <strong className="is-accent">{persona.title}</strong>
            </div>
            <div>
              <span>Live Intent Score</span>
              <strong>
                {intentScore} / 100 · {fmtDuration(elapsed)}
              </strong>
            </div>
            <div>
              <span>Engines Stress-Tested</span>
              <strong>{labs} / 4 live suites</strong>
            </div>
            <div>
              <span>Scroll &amp; Telemetry Signals</span>
              <strong>
                {maxScroll}% depth · {interactions} actions
              </strong>
            </div>
            <div>
              <span>Compiled Bundle Weight</span>
              <strong>{BUILD ? `${fmtKb(BUILD.jsGz)} JS · ${fmtKb(BUILD.cssGz)} CSS (gzip)` : `Commit ${__COMMIT__}`}</strong>
            </div>
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <span className="footer-col__title">Episode Index</span>
            <a href="#simulator" onClick={(e) => (e.preventDefault(), scrollToSection('simulator'))}>
              EP.02 · The Leak (Twin Engine)
            </a>
            <a href="#suites" onClick={(e) => (e.preventDefault(), scrollToSection('suites'))}>
              EP.03 · Live Fire (4 Engines)
            </a>
            <a href="#architecture" onClick={(e) => (e.preventDefault(), scrollToSection('architecture'))}>
              EP.04 · The Tower (3D Stack)
            </a>
            <a href="#commissions" onClick={(e) => (e.preventDefault(), scrollToSection('commissions'))}>
              EP.05 · The Price (Commissions)
            </a>
            <a href="#concierge" onClick={(e) => (e.preventDefault(), scrollToSection('concierge'))}>
              EP.06 · The Deal (30s Brief)
            </a>
          </div>

          <div className="footer-col">
            <span className="footer-col__title">3D Island Sky</span>
            <button type="button" className={finish === 'obsidian' ? 'is-active' : ''} onClick={() => setFinish('obsidian')}>
              Sunset {finish === 'obsidian' ? '· Active' : ''}
            </button>
            <button type="button" className={finish === 'neon' ? 'is-active' : ''} onClick={() => setFinish('neon')}>
              Night Shift / Neon Carbon {finish === 'neon' ? '· Active' : ''}
            </button>
            <button type="button" className={finish === 'titanium' ? 'is-active' : ''} onClick={() => setFinish('titanium')}>
              Blood Moon {finish === 'titanium' ? '· Active' : ''}
            </button>
          </div>

          <div className="footer-col">
            <span className="footer-col__title">Power Shortcuts</span>
            <button type="button" onClick={() => togglePsycho()}>
              <kbd>P</kbd> ☠ Total Eclipse Psycho
            </button>
            <button type="button" onClick={() => toggleOrbitMode()}>
              <kbd>O</kbd> 3D Island Free-Orbit
            </button>
            <button type="button" onClick={() => toggleOverdrive()}>
              <kbd>X</kbd> ⚡ Sakuga Overdrive
            </button>
            <button type="button" onClick={() => appStore.set({ paletteOpen: true })}>
              <kbd>⌘K</kbd> Command Palette
            </button>
            <button type="button" className={salesXray ? 'is-active' : ''} onClick={() => toggleSalesXray()}>
              <kbd>S</kbd> Sales Psychology X-Ray
            </button>
            <button type="button" onClick={() => appStore.set((s) => ({ inspector: !s.inspector }))}>
              <kbd>I</kbd> Architectural Caliper
            </button>
            <span>
              <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Switch Sky
            </span>
          </div>

          <div className="footer-col">
            <span className="footer-col__title">Direct Principal Line</span>
            <a href={`mailto:${SAAD.email}`}>{SAAD.email}</a>
            {SAAD.socials
              .filter((s) => s.href)
              .map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              ))}
            <span className="footer-col__avail">● {SAAD.availability}</span>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          <span>SAAD BHALIL</span>
        </div>

        <div className="footer-base">
          <span>
            © {new Date().getFullYear()} {SAAD.name}. Engineered from first principles — zero templates, zero UI kits, zero bloat.
          </span>
          <span>
            Build {__COMMIT__} · {SAAD.location}
          </span>
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault()
              acoustic.tap()
              scrollToSection('hero')
            }}
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
