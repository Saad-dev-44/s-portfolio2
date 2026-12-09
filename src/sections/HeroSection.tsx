import { HERO_PILLARS, HERO_REALITY_COMPARISON, SAAD } from '../data/portfolio'
import { appStore, recordInteraction, sayWhisper, scrollToSection, setHeroChaos, toggleSalesXray, useStore } from '../core/state'
import { acoustic } from '../core/sound'
import { LiquidMonolith } from '../webgl/LiquidMonolith'
import { TiltCard } from '../components/TiltCard'
import { SalesPin } from '../components/SalesPin'

export function HeroSection() {
  const activePillar = useStore(appStore, (s) => s.heroPillar)
  const heroChaos = useStore(appStore, (s) => s.heroChaos)
  const salesXray = useStore(appStore, (s) => s.salesXray)

  const selectPillar = (id: 0 | 1 | 2, click = false) => {
    if (appStore.get().heroPillar !== id) {
      appStore.set({ heroPillar: id })
      if (click) {
        acoustic.tap(0.95 + id * 0.08)
        recordInteraction()
        const names = [
          'Tourbillon Gimbal locked — engineered for 10× traffic spikes without breaking a sweat.',
          'Faceted Helical Rotor — zero-template 3D & TypeScript craft that commands instant price authority.',
          'Parabolic Gravity Array — positioning, anchoring, and telemetry wired straight into checkout.',
        ]
        sayWhisper(`PILLAR 0${id + 1}`, names[id])
      }
    }
  }

  const reality = heroChaos ? HERO_REALITY_COMPARISON.chaos : HERO_REALITY_COMPARISON.unified

  return (
    <section id="hero" className="hero-section" data-section="hero">
      <div className="container">
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">
              {SAAD.title} — {SAAD.location}
            </p>

            <h1 className="hero-headline">
              Systems built to survive.
              <span className="hero-headline__serif">Interfaces built to close.</span>
            </h1>

            <p className="hero-lead">
              Most companies hire a backend architect who ignores users, a design studio that fears math, and a growth
              agency that ships 60-slide excuses. I unify all three — turning sluggish stacks and polite brochure sites
              into sub-40ms revenue machines.
            </p>

            {/* Interactive Founder Reality Switch */}
            <div className={`reality-box ${heroChaos ? 'is-chaos' : ''}`}>
              <div className="reality-box__bar">
                <span className="reality-box__kicker">LIVE ARCHITECTURE COMPARISON</span>
                <div className="seg-pill seg-pill--compact" role="group" aria-label="Compare execution reality">
                  <button
                    type="button"
                    id="reality-unified-btn"
                    className={!heroChaos ? 'is-active' : ''}
                    onClick={() => {
                      acoustic.confirm()
                      setHeroChaos(false)
                    }}
                  >
                    ✦ Saad · Unified Principal
                  </button>
                  <button
                    type="button"
                    id="reality-chaos-btn"
                    className={heroChaos ? 'is-active is-danger-tab' : ''}
                    onClick={() => {
                      acoustic.tap(0.76)
                      setHeroChaos(true)
                    }}
                  >
                    ⚠ “3 Freelancers &amp; A Prayer”
                  </button>
                </div>
              </div>

              <p className="reality-box__headline">{reality.headline}</p>

              <div className="reality-box__metrics">
                {reality.metrics.map((m) => (
                  <div key={m.label} className="reality-metric">
                    <span>{m.label}</span>
                    <strong className={m.tone === 'bad' ? 'tone-bad' : 'tone-good'}>{m.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-actions">
              <a
                href="#simulator"
                id="hero-primary-cta"
                className="btn-luxe btn-luxe--primary"
                onClick={(e) => {
                  e.preventDefault()
                  acoustic.confirm()
                  scrollToSection('simulator')
                }}
              >
                <span>Quantify Your Funnel Leak</span>
                <span aria-hidden="true">↓</span>
              </a>

              <a
                href="#suites"
                id="hero-secondary-cta"
                className="btn-luxe btn-luxe--ghost"
                onClick={(e) => {
                  e.preventDefault()
                  acoustic.tap()
                  scrollToSection('suites')
                }}
              >
                <span>Stress-Test 4 Live Engines</span>
              </a>

              <button
                type="button"
                id="hero-xray-cta"
                className={`btn-luxe btn-luxe--subtle ${salesXray ? 'is-active' : ''}`}
                onClick={() => {
                  acoustic.tap(1.12)
                  toggleSalesXray()
                }}
              >
                <span>{salesXray ? 'Hide Sales X-Ray' : 'Why This Page Converts'}</span>
              </button>
            </div>
          </div>

          <div className="hero-sculpture">
            <LiquidMonolith />
          </div>
        </div>

        <SalesPin sectionKey="hero" />

        {/* 3D-Tilting Interactive Discipline Rail — morphs the 3D Horological Core */}
        <div className="pillar-rail" role="tablist" aria-label="Core engineering and commercial disciplines">
          {HERO_PILLARS.map((p) => {
            const active = activePillar === p.id
            return (
              <TiltCard key={p.id} maxTilt={5}>
                <button
                  type="button"
                  role="tab"
                  id={`hero-pillar-${p.id}`}
                  aria-selected={active}
                  className={`pillar-card ${active ? 'is-active' : ''}`}
                  onMouseEnter={() => selectPillar(p.id, false)}
                  onClick={() => selectPillar(p.id, true)}
                >
                  <div className="pillar-card__top">
                    <span className="pillar-card__index">{p.index}</span>
                    <span className="pillar-card__sub">{p.subtitle}</span>
                  </div>
                  <h2 className="pillar-card__title">{p.title}</h2>
                  <p className="pillar-card__detail">{p.detail}</p>
                  <div className="pillar-card__foot">
                    <span className="pillar-card__metric">{p.metric}</span>
                    <span className="pillar-card__morph">Morph 3D ↻</span>
                  </div>
                </button>
              </TiltCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}
