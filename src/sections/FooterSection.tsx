import { SAAD } from '../data/portfolio'
import { appStore, resetTelemetry, scrollToSection, setFinish, useStore } from '../core/state'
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
  const finish = useStore(appStore, (s) => s.finish)

  const intentScore = Math.min(100, Math.round(Math.min(30, elapsed * 0.5) + maxScroll * 0.3 + interactions * 4 + labs * 8))

  return (
    <footer className="footer-section">
      <div className="container">
        {/* Transparent On-Device Telemetry Mirror — clean, non-floating, zero tracking */}
        <div className="telemetry-mirror">
          <div className="telemetry-mirror__head">
            <div>
              <span className="telemetry-mirror__kicker">ON-DEVICE SESSION MIRROR · ZERO NETWORK TRACKERS</span>
              <p>
                Real-time behavioral scoring computed 100% locally in your browser — the exact privacy-first telemetry architecture
                I build for client funnels.
              </p>
            </div>
            <button type="button" id="reset-telemetry-btn" className="btn-luxe btn-luxe--ghost btn-luxe--sm" onClick={resetTelemetry}>
              Reset Local State
            </button>
          </div>

          <div className="telemetry-mirror__grid">
            <div>
              <span>Session Intent Score</span>
              <strong className="is-accent">{intentScore} / 100</strong>
            </div>
            <div>
              <span>Active Dwell Time</span>
              <strong>{fmtDuration(elapsed)}</strong>
            </div>
            <div>
              <span>Suites Explored</span>
              <strong>{labs} / 4 live instruments</strong>
            </div>
            <div>
              <span>Depth &amp; Signals</span>
              <strong>
                {maxScroll}% depth · {interactions} actions
              </strong>
            </div>
            <div>
              <span>Verified Bundle Weight</span>
              <strong>{BUILD ? `${fmtKb(BUILD.jsGz)} JS · ${fmtKb(BUILD.cssGz)} CSS (gzip)` : `Commit ${__COMMIT__}`}</strong>
            </div>
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <span className="footer-col__title">Index</span>
            <a href="#simulator" onClick={(e) => (e.preventDefault(), scrollToSection('simulator'))}>
              01 · Twin Engine
            </a>
            <a href="#suites" onClick={(e) => (e.preventDefault(), scrollToSection('suites'))}>
              02 · Live Proof Suites
            </a>
            <a href="#architecture" onClick={(e) => (e.preventDefault(), scrollToSection('architecture'))}>
              03 · Vertical Stack
            </a>
            <a href="#commissions" onClick={(e) => (e.preventDefault(), scrollToSection('commissions'))}>
              04 · Commissions
            </a>
            <a href="#concierge" onClick={(e) => (e.preventDefault(), scrollToSection('concierge'))}>
              05 · Concierge
            </a>
          </div>

          <div className="footer-col">
            <span className="footer-col__title">Material Finishes</span>
            <button type="button" className={finish === 'obsidian' ? 'is-active' : ''} onClick={() => setFinish('obsidian')}>
              Obsidian Gold {finish === 'obsidian' ? '· Active' : ''}
            </button>
            <button type="button" className={finish === 'neon' ? 'is-active' : ''} onClick={() => setFinish('neon')}>
              Neon Carbon {finish === 'neon' ? '· Active' : ''}
            </button>
            <button type="button" className={finish === 'titanium' ? 'is-active' : ''} onClick={() => setFinish('titanium')}>
              Titanium Day {finish === 'titanium' ? '· Active' : ''}
            </button>
          </div>

          <div className="footer-col">
            <span className="footer-col__title">Shortcuts</span>
            <button type="button" onClick={() => appStore.set({ paletteOpen: true })}>
              <kbd>⌘K</kbd> Command Palette
            </button>
            <button type="button" onClick={() => appStore.set((s) => ({ inspector: !s.inspector }))}>
              <kbd>I</kbd> Architectural Caliper
            </button>
            <span>
              <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Switch Finish
            </span>
          </div>

          <div className="footer-col">
            <span className="footer-col__title">Direct</span>
            <a href={`mailto:${SAAD.email}`}>{SAAD.email}</a>
            {SAAD.socials
              .filter((s) => s.href)
              .map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              ))}
            <span className="footer-col__avail">{SAAD.availability}</span>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          <span>SAAD BHALIL</span>
        </div>

        <div className="footer-base">
          <span>
            © {new Date().getFullYear()} {SAAD.name}. Crafted from first principles — zero templates, zero UI kits.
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
