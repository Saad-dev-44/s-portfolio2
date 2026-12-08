import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { hero, offers, personas, profile } from '../content/profile'
import { X } from '../components/XRay'
import { CarbonReactor } from '../carbon/CarbonReactor'
import { setPersona, usePersona, personaStore } from '../lib/persona'
import { ui, useStore } from '../lib/store'
import { Rich } from '../components/Rich'
import { toast } from '../components/toast'
import { sfx } from '../lib/audio'
import { triggerCutIn } from '../components/CutIn'

/** Magnetic button that physically pulls toward the cursor and flashes an anime katana sheen. */
function MagneticLink({
  href,
  className,
  cursor,
  onClick,
  children,
}: {
  href: string
  className: string
  cursor: string
  onClick?: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const dx = ((e.clientX - r.left) / r.width - 0.5) * 14
    const dy = ((e.clientY - r.top) / r.height - 0.5) * 10
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }
  return (
    <a
      ref={ref}
      href={href}
      className={`mag ${className}`}
      data-cursor={cursor}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onClick}
    >
      {children}
    </a>
  )
}

function Dimension({ target }: { target: RefObject<HTMLElement | null> }) {
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = target.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(Math.round(el.getBoundingClientRect().width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [target])
  return (
    <div className="dim" style={{ width: w || undefined }} aria-hidden="true">
      <span className="dim__tick" />
      <span className="dim__line" />
      <span className="dim__label">{w} px // live caliper</span>
      <span className="dim__line" />
      <span className="dim__tick" />
    </div>
  )
}

function ScrambleWord({ text }: { text: string }) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#'
    let frame = 0
    const total = 24
    const id = window.setInterval(() => {
      frame++
      const progress = frame / total
      const out = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '.') return ch
          if (idx / text.length < progress) return ch
          return glyphs[(frame * 7 + idx * 13) % glyphs.length]
        })
        .join('')
      setShown(out)
      if (frame >= total) {
        setShown(text)
        clearInterval(id)
      }
    }, 30)
    return () => clearInterval(id)
  }, [text])
  return <>{shown}</>
}

const TICKER = [
  '09 LIVE ENGINES IN-TAB',
  'RAW WEBGL2 DOMAIN SINGULARITY',
  'LIVE MLP NEURAL NETWORK',
  'KAFKA DATA RIVER + HYPERLOGLOG',
  'DISTRIBUTED CHAOS LAB',
  'BAYESIAN A/B ENGINE',
  'PROCEDURAL WEB AUDIO SYNTH',
  'ZERO TEMPLATES · ZERO UI KITS',
]

export function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const p = usePersona()
  const changedAt = useStore(personaStore, (s) => s.changedAt)

  const pick = (id: (typeof personas)[number]['id']) => {
    const next = p.id === id ? 'any' : id
    setPersona(next)
    const np = personas.find((x) => x.id === next)!
    ui.set({ activeSystem: np.order[0] })
    sfx.tick(next === 'any' ? 0.9 : 1.18)
    if (next !== 'any') {
      triggerCutIn('READER PROTOCOL CALIBRATED', `${np.label.toUpperCase()} MODE`, next === 'cto' ? 'cyan' : 'volt', false)
      toast(`Deck & brief recalibrated for ${np.short}.`, 'accent')
    }
  }

  return (
    <section id="hero" className="hero" data-section="hero" data-label="00 // DOMAIN">
      {/* Oversized anime kinetic background watermark */}
      <div className="hero__ghost" aria-hidden="true">
        <span>SAAD</span>
        <span lang="ar">مْعلّم</span>
      </div>

      <div className="wrap hero__wrap">
        <div className="hero__grid">
          <div className="hero__text">
            <div className="hero__kicker">
              <span className="hero__act">ACT 00</span>
              <span className="hero__kicker-code">{profile.codename}</span>
              <span className="hero__kicker-sep hide-sm" />
              <span className="hide-sm">{profile.role}</span>
              <span className="hero__kicker-sep" />
              <span className="hero__avail">
                <span className="led led--accent led--pulse" />
                {profile.availability}
              </span>
            </div>

            <X
              title="Pattern interrupt"
              note="Outcome first, job title never. Tri-layer kinetic display type with hollow architectural stroke and chromatic volt-crimson impact."
              place="r"
              className="hero__titlewrap"
            >
              <h1 className="hero__title" ref={titleRef}>
                <span className="hero__line" style={{ ['--i' as string]: 0 }}>
                  <span data-text="SYSTEMS THAT">SYSTEMS THAT</span>
                </span>
                <span className="hero__line hero__line--stroke" style={{ ['--i' as string]: 1 }}>
                  <span data-text="SCALE. SOFTWARE">SCALE. SOFTWARE</span>
                </span>
                <span className="hero__line hero__line--punch" style={{ ['--i' as string]: 2 }}>
                  <em data-text={hero.punch}>
                    <ScrambleWord text={hero.punch} />
                  </em>
                </span>
              </h1>
            </X>
            <Dimension target={titleRef} />

            <X
              title="Authority by capability"
              note="Zero vague adjectives. Frames architecture, streaming data, ML and conversion closing as one unified craft."
              place="r"
              className="xr--fit"
            >
              <p className="hero__sub" key={p.id}>
                <Rich text={p.sub} />
              </p>
            </X>

            <div className="hero__ctas">
              <MagneticLink href="#work" className="btn btn--primary" cursor="enter deck" onClick={() => sfx.tick(1.15)}>
                {p.cta} <span aria-hidden="true">↓</span>
              </MagneticLink>
              <MagneticLink href="#contact" className="btn btn--crimson" cursor="commission" onClick={() => sfx.tick()}>
                Scope a project <span aria-hidden="true">→</span>
              </MagneticLink>
            </div>

            <X
              title="Message–market fit"
              note="One switch recalibrates the entire portfolio live with an anime cut-in: intro copy, CTA, Command Deck priority, and spotlighted offer."
              place="r"
              className="xr--fit"
            >
              <div className="persona" role="group" aria-label="Tailor this page for your role">
                <span className="persona__k">CALIBRATE VIEW FOR</span>
                <div className="persona__opts">
                  {personas
                    .filter((x) => x.id !== 'any')
                    .map((x) => (
                      <button
                        key={x.id}
                        className={`persona__b ${p.id === x.id ? 'is-on' : ''}`}
                        aria-pressed={p.id === x.id}
                        onClick={() => pick(x.id)}
                        data-cursor="calibrate"
                      >
                        {x.label}
                      </button>
                    ))}
                </div>
              </div>
              {p.id !== 'any' && changedAt > 0 && (
                <p className="persona__note" key={changedAt}>
                  CALIBRATED FOR {p.short.toUpperCase()} · Command Deck re-prioritized ·{' '}
                  {offers.find((o) => o.id === p.featured)?.name} spotlighted.
                </p>
              )}
            </X>
          </div>

          <X
            title="Un-copyable proof-of-craft"
            note="Full-bleed raw WebGL2 GLSL ES 3.00 volumetric Domain Singularity with rotating 8-fold Khatam sacred geometry and live RGB chromatic dispersion. Click to trigger a Black Flash impact."
            place="it"
            className="hero__wall"
          >
            <CarbonReactor />
          </X>
        </div>

        <X
          title="Specificity > adjectives"
          note="Every metric is verifiable right inside your DevTools — nine live engines, zero UI libraries, raw shaders."
          place="tr"
        >
          <dl className="hero__stats">
            {hero.stats.map((s, idx) => (
              <div key={s.label} className="hero__stat" data-rv style={{ ['--d' as string]: `${idx * 70}ms` }}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </X>
      </div>

      {/* Diagonal kinetic anime marquee banner */}
      <div className="slash-ticker" aria-hidden="true">
        <div className="slash-ticker__track">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={i}>
              <i>◆</i> {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
