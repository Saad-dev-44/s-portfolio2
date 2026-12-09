import { HERO_PILLARS, HERO_REALITY_COMPARISON, SAAD } from '../data/portfolio'
import {
  appStore,
  recordInteraction,
  sayWhisper,
  scrollToSection,
  setHeroChaos,
  toggleSalesXray,
  useStore,
} from '../core/state'
import { acoustic } from '../core/sound'
import { TiltCard } from '../components/TiltCard'
import { SalesPin } from '../components/SalesPin'

const PILLAR_QUIPS = [
  'Distributed systems: the part of me that yawns when Hacker News DDoSes your front door.',
  'Product craft: interfaces so ruthless your pricing page never has to apologise again.',
  'Revenue engineering: I wire positioning and telemetry straight into Stripe. Feelings optional.',
]

export function HeroSection() {
  const activePillar = useStore(appStore, (s) => s.heroPillar)
  const heroChaos = useStore(appStore, (s) => s.heroChaos)
  const salesXray = useStore(appStore, (s) => s.salesXray)
  const psycho = useStore(appStore, (s) => s.psycho)

  const selectPillar = (id: 0 | 1 | 2, click = false) => {
    if (appStore.get().heroPillar === id && !click) return
    appStore.set({ heroPillar: id })
    if (click) {
      acoustic.tap(0.95 + id * 0.08)
      recordInteraction()
      sayWhisper(`ARC 0${id + 1}`, PILLAR_QUIPS[id])
    }
  }

  const reality = heroChaos ? HERO_REALITY_COMPARISON.chaos : HERO_REALITY_COMPARISON.unified

  return (
    <section
      id="hero"
      className={`hero ${heroChaos ? 'is-chaos' : ''} ${psycho ? 'is-psycho' : ''}`}
      data-section="hero"
      data-world-hit
    >
      <div className="hero__vertical" aria-hidden="true">
        狂気の設計者 ・ 二十八ミリ秒 ・ 容赦なし
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__kicker">
            <span className="ep-tag">EP.01</span>
            <span>CASE #SB-44</span>
            <span className="hero__kicker-dim">
              {SAAD.countryCode} · 33.57°N · {SAAD.availability} (RATES RISE NEXT)
            </span>
          </p>

          <h1 className="hero__title" aria-label={`${SAAD.name} — ${SAAD.title}`}>
            <span className="hero__saad" data-text="SAAD" aria-hidden="true">
              SAAD
            </span>
            <span className="hero__side" aria-hidden="true">
              <span className="hero__bhalil">BHALIL</span>
              <span className="hero__role">
                Systems Architect
                <br />& Revenue Psychopath
              </span>
            </span>
          </h1>

          <div className="hero__tapes">
            <span className="tape tape--ink">Systems that refuse to die.</span>
            <span className="tape tape--red">Interfaces that force the close.</span>
          </div>

          <p className="hero__lead">
            Most founders hire a backend engineer who hates users, a studio terrified of math, and an agency that bills
            $40k for a <del className="redacted">6-week discovery deck</del>. I am all three inside one skull.{' '}
            <strong>Zero standups. 28ms p99. Pure Stripe violence.</strong>
          </p>

          <div className="hero__ctas">
            <a
              href="#concierge"
              id="hero-primary-cta"
              className="btn btn--acid"
              onClick={(e) => {
                e.preventDefault()
                acoustic.confirm()
                scrollToSection('concierge')
              }}
            >
              Hire the psychopath <span aria-hidden="true">→</span>
            </a>
            <a
              href="#simulator"
              id="hero-secondary-cta"
              className="btn btn--paper"
              onClick={(e) => {
                e.preventDefault()
                acoustic.tap()
                scrollToSection('simulator')
              }}
            >
              Audit your leak <span aria-hidden="true">↓</span>
            </a>
            <button
              type="button"
              id="hero-xray-cta"
              className={`btn btn--ghost ${salesXray ? 'is-active' : ''}`}
              onClick={() => {
                acoustic.tap(1.12)
                toggleSalesXray()
              }}
            >
              {salesXray ? 'Hide X-Ray' : 'Why this converts'} <kbd>S</kbd>
            </button>
          </div>

          <div className={`reality ${heroChaos ? 'is-chaos' : ''}`}>
            <div className="reality__bar">
              <span className="reality__kicker">Choose your Friday 5PM</span>
              <div className="reality__switch" role="group" aria-label="Compare execution reality">
                <button
                  type="button"
                  id="reality-unified-btn"
                  className={!heroChaos ? 'is-active' : ''}
                  onClick={() => {
                    acoustic.confirm()
                    setHeroChaos(false)
                  }}
                >
                  ✦ Saad · 1 Skull
                </button>
                <button
                  type="button"
                  id="reality-chaos-btn"
                  className={heroChaos ? 'is-active is-danger' : ''}
                  onClick={() => {
                    acoustic.psycho()
                    setHeroChaos(true)
                  }}
                >
                  ⚠ 3 Freelancers &amp; A Prayer
                </button>
              </div>
            </div>
            <p className="reality__headline">{reality.headline}</p>
            <div className="reality__metrics">
              {reality.metrics.map((m) => (
                <div key={m.label} className="reality__metric">
                  <span>{m.label}</span>
                  <strong className={m.tone === 'bad' ? 'tone-bad' : 'tone-good'}>{m.value}</strong>
                </div>
              ))}
            </div>
            <p className="reality__hint">
              {heroChaos
                ? '↑ look at the island burning. that is your current Slack channel.'
                : '↑ flip to "3 Freelancers" — or press P for Total Eclipse.'}
            </p>
          </div>
        </div>

        <div className="hero__stickers" aria-hidden="true">
          <span className="stamp stamp--approved">
            Certified Psychopath
            <br />
            Prod Approved
          </span>
          <span className="sticker sticker--tape">AGENCIES HATE THIS TAB</span>
          <span className="sticker sticker--metric">
            p99 <b>28ms</b>
          </span>
          <span className="scribble scribble--die">
            this stack won’t die
            <br />
            <em>(yours might)</em>
            <svg viewBox="0 0 120 80" className="scribble__arrow">
              <path d="M8 10 C 40 6, 80 20, 100 62" />
              <path d="M86 56 L 101 64 L 104 47" />
            </svg>
          </span>
          <span className="sticker sticker--barcode">
            <i />
            KILL-044-CASA
          </span>
          <span className="scribble scribble--click">smash the sky ✸</span>
        </div>
      </div>

      <div className="container">
        <SalesPin sectionKey="hero" />
        <div className="hero__arcs" role="tablist" aria-label="Core disciplines">
          {HERO_PILLARS.map((p) => {
            const active = activePillar === p.id
            return (
              <TiltCard key={p.id} maxTilt={6}>
                <button
                  type="button"
                  role="tab"
                  id={`hero-pillar-${p.id}`}
                  aria-selected={active}
                  className={`arc ${active ? 'is-active' : ''}`}
                  onMouseEnter={() => selectPillar(p.id, false)}
                  onClick={() => selectPillar(p.id, true)}
                >
                  <span className="arc__num">{p.index}</span>
                  <span className="arc__sub">{p.subtitle}</span>
                  <span className="arc__title">{p.title}</span>
                  <span className="arc__detail">{p.detail}</span>
                  <span className="arc__metric">{p.metric}</span>
                </button>
              </TiltCard>
            )
          })}
        </div>
      </div>

      <div className="hero__cue" aria-hidden="true">
        <span>descend</span>
        <i />
        <span>処刑へ</span>
      </div>
    </section>
  )
}
