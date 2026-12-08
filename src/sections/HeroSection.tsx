import { HERO_PILLARS, SAAD } from '../data/portfolio'
import { appStore, scrollToSection, useStore } from '../core/state'
import { acoustic } from '../core/sound'
import { LiquidMonolith } from '../webgl/LiquidMonolith'

export function HeroSection() {
  const activePillar = useStore(appStore, (s) => s.heroPillar)

  return (
    <section id="hero" className="hero-section" data-section="hero">
      <div className="container">
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="eyebrow reveal is-visible">
              {SAAD.title} — {SAAD.location}
            </p>

            <h1 className="hero-heading reveal is-visible" style={{ ['--delay' as string]: '60ms' }}>
              Engineering depth.
              <br />
              Commercial <em>gravity.</em>
            </h1>

            <p className="hero-lead reveal is-visible" style={{ ['--delay' as string]: '120ms' }}>
              Most teams hire one person to architect the platform, another to polish the product, and a third to figure out why
              traffic isn’t converting. I unify all three — building resilient systems and tactile software engineered from day one
              to move revenue.
            </p>

            <div className="hero-actions reveal is-visible" style={{ ['--delay' as string]: '180ms' }}>
              <a
                href="#simulator"
                id="hero-explore-cta"
                className="btn-luxe btn-luxe--primary"
                onClick={(e) => {
                  e.preventDefault()
                  acoustic.tap(1.08)
                  scrollToSection('simulator')
                }}
              >
                <span>Test the Twin Engine</span>
                <span aria-hidden="true">↓</span>
              </a>
              <a
                href="#suites"
                id="hero-suites-cta"
                className="btn-luxe btn-luxe--ghost"
                onClick={(e) => {
                  e.preventDefault()
                  acoustic.tap(0.98)
                  scrollToSection('suites')
                }}
              >
                <span>Explore 4 Live Suites</span>
              </a>
            </div>
          </div>

          <div className="hero-visual reveal is-visible" style={{ ['--delay' as string]: '140ms' }}>
            <LiquidMonolith />
          </div>
        </div>

        <div className="pillar-rail" role="tablist" aria-label="Core disciplines — select to morph 3D sculpture">
          {HERO_PILLARS.map((p) => {
            const active = activePillar === p.id
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                id={`hero-pillar-${p.id}`}
                aria-selected={active}
                className={`pillar-card ${active ? 'is-active' : ''}`}
                onPointerEnter={() => {
                  if (activePillar !== p.id) {
                    appStore.set({ heroPillar: p.id })
                  }
                }}
                onClick={() => {
                  appStore.set({ heroPillar: p.id })
                  acoustic.tap(1 + p.id * 0.1)
                }}
              >
                <div className="pillar-card__top">
                  <span className="pillar-card__index">{p.index}</span>
                  <span className="pillar-card__sub">{p.subtitle}</span>
                </div>
                <strong className="pillar-card__title">{p.title}</strong>
                <p className="pillar-card__body">{p.detail}</p>
                <span className="pillar-card__metric">{p.metric}</span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
