import { useState } from 'react'
import { CADENCE, STACK_LAYERS } from '../data/portfolio'
import { recordInteraction } from '../core/state'
import { acoustic } from '../core/sound'

export function StackArchitecture() {
  const [selectedId, setSelectedId] = useState<string>(STACK_LAYERS[0].id)
  const active = STACK_LAYERS.find((l) => l.id === selectedId) ?? STACK_LAYERS[0]

  return (
    <section id="architecture" className="section" data-section="architecture">
      <div className="container">
        <div className="section-header reveal">
          <div>
            <p className="eyebrow">03 · Vertical Integration</p>
            <h2 className="section-title">
              One coherent stack, <em>ad click to warehouse.</em>
            </h2>
          </div>
          <p className="section-aside">
            Handoffs between marketing agencies, frontend contractors, and data engineers are where momentum dies. I own all four
            layers as a single vertical slice.
          </p>
        </div>

        <div className="stack-grid reveal">
          <div className="stack-layers" role="tablist" aria-label="Full-stack vertical layers">
            {STACK_LAYERS.map((item) => {
              const isSelected = item.id === active.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`stack-layer-${item.id}`}
                  aria-selected={isSelected}
                  className={`layer-row ${isSelected ? 'is-active' : ''}`}
                  onPointerEnter={() => {
                    if (selectedId !== item.id) setSelectedId(item.id)
                  }}
                  onClick={() => {
                    setSelectedId(item.id)
                    acoustic.tap(1.04)
                    recordInteraction()
                  }}
                >
                  <div className="layer-row__meta">
                    <span className="layer-row__code">{item.layer}</span>
                    <span className="layer-row__kpi">{item.latencyOrKpi}</span>
                  </div>
                  <strong className="layer-row__name">{item.name}</strong>
                  <span className="layer-row__role">{item.role}</span>
                </button>
              )
            })}
          </div>

          <div className="stack-detail" key={active.id}>
            <div className="stack-detail__top">
              <span className="stack-detail__layer">{active.layer}</span>
              <span className="stack-detail__target">{active.latencyOrKpi}</span>
            </div>

            <h3 className="stack-detail__title">{active.name}</h3>
            <p className="stack-detail__summary">{active.summary}</p>

            <div className="stack-detail__caps">
              {active.capabilities.map((cap) => (
                <span key={cap} className="cap-chip">
                  {cap}
                </span>
              ))}
            </div>

            <div className="stack-detail__synergy">
              <span>Cross-layer leverage</span>
              <p>{active.synergy}</p>
            </div>
          </div>
        </div>

        <div className="cadence-wrap reveal">
          <div className="cadence-head">
            <span className="eyebrow">Execution Cadence</span>
            <h3>Measured twice. Shipped every week.</h3>
          </div>

          <div className="cadence-grid">
            {CADENCE.map((step) => (
              <article key={step.phase} className="cadence-card">
                <div className="cadence-card__top">
                  <span className="cadence-card__num">{step.phase}</span>
                  <span className="cadence-card__win">{step.window}</span>
                </div>
                <h4 className="cadence-card__title">{step.title}</h4>
                <p className="cadence-card__body">{step.body}</p>
                <span className="cadence-card__artifact">{step.artifact}</span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
