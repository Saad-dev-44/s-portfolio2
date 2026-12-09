import { useRef, useState, type PointerEvent } from 'react'
import { CADENCE, STACK_LAYERS } from '../data/portfolio'
import { appStore, recordInteraction, sayWhisper, useStore } from '../core/state'
import { acoustic } from '../core/sound'
import { TiltCard } from '../components/TiltCard'
import { SalesPin } from '../components/SalesPin'

export function StackArchitecture() {
  const [selected, setSelected] = useState(0)
  const exploded = useStore(appStore, (s) => s.stackExploded)
  const isoRef = useRef<HTMLDivElement>(null)
  const layer = STACK_LAYERS[selected]

  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const el = isoRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--iso-rx', `${(54 - ny * 10).toFixed(2)}deg`)
    el.style.setProperty('--iso-rz', `${(-35 + nx * 14).toFixed(2)}deg`)
  }

  const onStageLeave = () => {
    const el = isoRef.current
    if (!el) return
    el.style.setProperty('--iso-rx', '54deg')
    el.style.setProperty('--iso-rz', '-35deg')
  }

  return (
    <section id="architecture" className="section" data-section="architecture">
      <div className="container">
        <div className="section-header reveal" data-ep="04" data-jp="塔" data-world-hit>
          <div>
            <p className="eyebrow">EP.04 — The Tower · Vertical Stack Cutaway</p>
            <h2 className="section-title">
              One principal mind <em>from Kafka offset to checkout copy.</em>
            </h2>
          </div>
          <p className="section-aside">
            Handoffs between disconnected teams are where latency sneaks in and conversion dies. Click or hover any 3D
            architectural slab below to inspect its ADR, failure shield, and boardroom impact.
          </p>
        </div>

        <SalesPin sectionKey="architecture" />

        <div className="stack-3d-workbench reveal">
          {/* Left: Interactive CSS-3D Isometric Exploded Monolith */}
          <div
            className="iso-stage"
            onPointerMove={onStageMove}
            onPointerLeave={onStageLeave}
          >
            <div className="iso-stage__bar">
              <span className="iso-stage__kicker">INTERACTIVE 3D ISOMETRIC STACK</span>
              <button
                type="button"
                id="toggle-stack-explode-btn"
                className={`switch-chip ${exploded ? 'is-on' : ''}`}
                onClick={() => {
                  const next = !exploded
                  appStore.set({ stackExploded: next })
                  acoustic.tap(next ? 1.15 : 0.92)
                  recordInteraction()
                  sayWhisper(
                    '3D STACK',
                    next
                      ? 'Exploded isometric view: watch telemetry packets traverse all 4 slabs vertically.'
                      : 'Compressed into a single unified monolith.',
                  )
                }}
                aria-pressed={exploded}
              >
                <span className="switch-chip__dot" />
                {exploded ? 'Exploded 3D View' : 'Compact Monolith'}
              </button>
            </div>

            <div className="iso-viewport">
              <div
                ref={isoRef}
                className={`iso-tower ${exploded ? 'is-exploded' : 'is-compact'}`}
                role="tablist"
                aria-label="3D Architectural Stack Slabs"
              >
                {/* Vertical laser telemetry buses connecting all 4 slabs */}
                <span className="iso-bus iso-bus--tl" aria-hidden="true" />
                <span className="iso-bus iso-bus--tr" aria-hidden="true" />
                <span className="iso-bus iso-bus--bl" aria-hidden="true" />
                <span className="iso-bus iso-bus--br" aria-hidden="true" />

                {STACK_LAYERS.map((item, idx) => {
                  const active = selected === idx
                  // idx 0 is top slab (L4), idx 3 is foundation slab (L1)
                  const revIdx = 3 - idx
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      id={`stack-layer-${item.id}`}
                      aria-selected={active}
                      style={{ '--slab-i': revIdx } as React.CSSProperties}
                      className={`iso-slab ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        setSelected(idx)
                        acoustic.tap(0.95 + idx * 0.06)
                        recordInteraction()
                        sayWhisper('ADR INSPECT', `${item.adrTitle} — ${item.latencyOrKpi}.`)
                      }}
                    >
                      <span className="iso-slab__edge-front" aria-hidden="true" />
                      <span className="iso-slab__edge-side" aria-hidden="true" />
                      <div className="iso-slab__face">
                        <div className="iso-slab__row">
                          <span className="iso-slab__code">{item.slabCode}</span>
                          <span className="iso-slab__kpi">{item.elevationLabel}</span>
                        </div>
                        <strong className="iso-slab__title">{item.name}</strong>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Quick slab selector pills for effortless mobile & keyboard access */}
            <div className="iso-quick-tabs" aria-label="Quick layer selector">
              {STACK_LAYERS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={selected === idx ? 'is-active' : ''}
                  onClick={() => {
                    setSelected(idx)
                    acoustic.tap(0.96 + idx * 0.06)
                    recordInteraction()
                  }}
                >
                  0{4 - idx} · {item.id.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Forensic Engineering & ADR Detail Panel */}
          <article className="stack-detail" key={layer.id}>
            <div className="stack-detail__head">
              <span className="stack-detail__badge">{layer.layer}</span>
              <span className="stack-detail__kpi">{layer.latencyOrKpi}</span>
            </div>

            <h3>{layer.name}</h3>
            <p className="stack-detail__summary">{layer.summary}</p>

            <div className="adr-callout">
              <span className="adr-callout__tag">{layer.adrTitle}</span>
              <p>{layer.adrDecision}</p>
              <div className="adr-callout__shield">
                <span>FAILURE SHIELD:</span>
                <strong>{layer.failureShield}</strong>
              </div>
            </div>

            <div className="stack-detail__chips">
              {layer.capabilities.map((cap) => (
                <span key={cap} className="tech-chip">
                  {cap}
                </span>
              ))}
            </div>

            <div className="stack-detail__synergy">
              <span>BOARDROOM &amp; REVENUE SYNERGY</span>
              <p>{layer.synergy}</p>
            </div>
          </article>
        </div>

        {/* 4-Phase Zero-Theater Execution Cadence */}
        <div className="cadence-block reveal">
          <div className="cadence-block__head">
            <span className="eyebrow">Execution Protocol · Zero Agency Theater</span>
            <h3>From forensic diagnosis to production commits in under a week.</h3>
          </div>

          <div className="cadence-grid">
            {CADENCE.map((step) => (
              <TiltCard key={step.phase} maxTilt={4.5}>
                <div className="cadence-card">
                  <div className="cadence-card__top">
                    <span className="cadence-card__num">{step.phase}</span>
                    <span className="cadence-card__win">{step.window}</span>
                  </div>
                  <h4>{step.title}</h4>
                  <p>{step.body}</p>
                  <span className="cadence-card__artifact">{step.artifact}</span>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
