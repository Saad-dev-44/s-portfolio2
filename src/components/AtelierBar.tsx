import { useEffect, useState } from 'react'
import { SAAD } from '../data/portfolio'
import {
  appStore,
  classifyVisitorPersona,
  computeIntentScore,
  notify,
  sayWhisper,
  scrollToSection,
  setFinish,
  toggleSalesXray,
  useStore,
  type FinishId,
} from '../core/state'
import { acoustic, toggleSound } from '../core/sound'

const NAV_ITEMS = [
  { id: 'simulator', label: 'The Leak', ep: '02' },
  { id: 'suites', label: 'Live Fire', ep: '03' },
  { id: 'architecture', label: 'The Tower', ep: '04' },
  { id: 'commissions', label: 'The Price', ep: '05' },
  { id: 'concierge', label: 'The Deal', ep: '06' },
] as const

const FINISHES: { id: FinishId; label: string; swatch: string }[] = [
  { id: 'obsidian', label: 'Sunset', swatch: '#ff7a2a' },
  { id: 'neon', label: 'Night Shift', swatch: '#2de2e6' },
  { id: 'titanium', label: 'Blood Moon', swatch: '#e3170a' },
]

function useCasablancaClock() {
  const read = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: SAAD.timezone,
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date())
  const [time, setTime] = useState(read)
  useEffect(() => {
    const id = window.setInterval(() => setTime(read()), 15000)
    return () => clearInterval(id)
  }, [])
  return time
}

export function AtelierBar() {
  const finish = useStore(appStore, (s) => s.finish)
  const sound = useStore(appStore, (s) => s.sound)
  const salesXray = useStore(appStore, (s) => s.salesXray)
  const active = useStore(appStore, (s) => s.activeSection)
  const whisper = useStore(appStore, (s) => s.whisper)
  const elapsedSec = useStore(appStore, (s) => s.elapsedSec)
  const maxScrollPct = useStore(appStore, (s) => s.maxScrollPct)
  const interactions = useStore(appStore, (s) => s.interactions)
  const labsExplored = useStore(appStore, (s) => s.labsExplored)
  const commissionsChecked = useStore(appStore, (s) => s.commissionsChecked)
  const chaosTriggered = useStore(appStore, (s) => s.chaosTriggered)
  const selectedCommission = useStore(appStore, (s) => s.selectedCommission)

  const time = useCasablancaClock()
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)

  const snapshot = appStore.get()
  // Ensure reactive subscription via destructured values above
  void maxScrollPct
  void interactions
  void labsExplored
  void commissionsChecked
  void chaosTriggered
  void selectedCommission
  const intentScore = computeIntentScore(snapshot)
  const persona = classifyVisitorPersona(snapshot)
  // Typical $150k/mo SaaS losing ~24% potential revenue ($36k/mo = ~$0.83/sec) to sluggish p99 & weak framing
  const leakedDollars = (Math.max(1, elapsedSec) * 0.84).toFixed(2)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
        setScrolled(window.scrollY > 18)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const handleFinish = (f: FinishId, label: string) => {
    setFinish(f)
    acoustic.tap(f === 'neon' ? 1.18 : f === 'titanium' ? 1.08 : 0.96)
    notify(`Sky · ${label}`)
  }

  const handleSound = () => {
    const on = toggleSound()
    notify(on ? 'Acoustic micro-feedback enabled' : 'Acoustic feedback muted')
    if (on) {
      sayWhisper('ACOUSTICS', 'Synthesized Web Audio watch-crown detents armed. Zero MP3 bloat.')
    }
  }

  return (
    <header className={`atelier-bar ${scrolled ? 'is-scrolled' : ''}`} id="atelier-header">
      <div className="container atelier-bar__inner">
        <a
          href="#hero"
          className="brand"
          id="brand-home-link"
          onClick={(e) => {
            e.preventDefault()
            acoustic.tap()
            scrollToSection('hero')
          }}
        >
          <span className="brand__monogram" aria-hidden="true">
            {SAAD.monogram}
          </span>
          <span className="brand__meta">
            <span className="brand__name">
              {SAAD.name} <em>サード</em>
            </span>
            <span className="brand__status">
              <i className="status-dot" />
              {SAAD.countryCode} {time} · {SAAD.availability}
            </span>
          </span>
        </a>

        <nav className="dock-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              id={`nav-${item.id}`}
              className={`dock-nav__link ${active === item.id ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault()
                acoustic.tap(1.05)
                scrollToSection(item.id)
              }}
            >
              <i>{item.ep}</i>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="atelier-bar__actions">
          <button
            type="button"
            id="toggle-sales-xray-btn"
            className={`xray-trigger ${salesXray ? 'is-active' : ''}`}
            onClick={() => {
              acoustic.confirm()
              toggleSalesXray()
            }}
            aria-pressed={salesXray}
            title="Reveal the sales psychology engineered into this portfolio (Shortcut: S)"
          >
            <i className="xray-trigger__dot" aria-hidden="true" />
            <span>X-Ray</span>
          </button>

          <div className="finish-picker" role="group" aria-label="Sky mode">
            {FINISHES.map((f) => (
              <button
                key={f.id}
                type="button"
                id={`finish-${f.id}`}
                className={`finish-picker__btn ${finish === f.id ? 'is-active' : ''}`}
                onClick={() => handleFinish(f.id, f.label)}
                title={`Sky: ${f.label}`}
                aria-label={`Switch sky to ${f.label}`}
                aria-pressed={finish === f.id}
              >
                <span style={{ background: f.swatch }} />
              </button>
            ))}
          </div>

          <button
            type="button"
            id="toggle-sound-btn"
            className={`icon-pill ${sound ? 'is-active' : ''}`}
            onClick={handleSound}
            aria-pressed={sound}
            aria-label="Toggle acoustic feedback"
            title="Acoustic micro-feedback"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 6.2H5.6L9.2 3.2V12.8L5.6 9.8H3V6.2Z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              {sound ? (
                <path
                  d="M11.4 5.4C12.3 6.2 12.8 7.1 12.8 8C12.8 8.9 12.3 9.8 11.4 10.6"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              ) : (
                <path d="M11.2 6.4L13.6 9.6M13.6 6.4L11.2 9.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              )}
            </svg>
          </button>

          <button
            type="button"
            id="open-palette-btn"
            className="cmd-trigger"
            onClick={() => {
              acoustic.tap(1.1)
              appStore.set({ paletteOpen: true })
            }}
            aria-label="Open command palette"
            title="Command Palette (⌘K)"
          >
            <kbd>⌘K</kbd>
          </button>

          <a
            href="#concierge"
            id="header-commission-cta"
            className="btn-luxe btn-luxe--primary btn-luxe--sm"
            onClick={(e) => {
              e.preventDefault()
              acoustic.tap(1.12)
              scrollToSection('concierge')
            }}
          >
            <span>Hire</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      {/* Sentient Atelier Narrator & Live Opportunity-Cost Ribbon */}
      <div className="sentient-ribbon" role="status" aria-live="polite">
        <div className="container sentient-ribbon__inner">
          <div className="sentient-ribbon__persona">
            <span className="sentient-ribbon__pulse" aria-hidden="true" />
            <span>
              INTENT <strong>{intentScore}/100</strong> · {persona.title}
            </span>
          </div>

          <p key={whisper.id} className="sentient-ribbon__whisper">
            <span className="sentient-ribbon__tag">{whisper.tag}</span>
            <span>{whisper.text}</span>
          </p>

          <button
            type="button"
            className="sentient-ribbon__leak"
            onClick={() => {
              acoustic.tap(1.06)
              sayWhisper('LEAK MATH', 'A $150k/mo SaaS with 380ms p99 & brochure copy leaks ~$0.84 every second. Plug your own numbers below.')
              scrollToSection('simulator')
            }}
            title="Estimated revenue leaked on an unoptimized $150k/mo funnel during your session — click to model yours"
          >
            <span>Your stack leaked while you read:</span>
            <strong>-${leakedDollars}</strong>
          </button>
        </div>
      </div>

      <div className="hazard-tape" aria-hidden="true" />
      <div className="atelier-bar__progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </header>
  )
}
