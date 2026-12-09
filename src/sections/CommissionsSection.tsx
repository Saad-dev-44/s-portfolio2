import { useState } from 'react'
import { COMMISSIONS, COMPARISON_ROWS, CURRENCIES, GUARANTEE, OBJECTIONS, type CurrencyCode } from '../data/portfolio'
import { appStore, notify, recordInteraction, sayWhisper, scrollToSection, useStore } from '../core/state'
import { acoustic } from '../core/sound'
import { TiltCard } from '../components/TiltCard'
import { SalesPin } from '../components/SalesPin'

function formatPrice(usd: number, code: CurrencyCode): string {
  const cfg = CURRENCIES[code]
  const raw = Math.round((usd * cfg.rate) / 10) * 10
  return `${cfg.symbol}${raw.toLocaleString('en-US')}${cfg.suffix ?? ''}`
}

export function CommissionsSection() {
  const currency = useStore(appStore, (s) => s.currency)
  const [objIdx, setObjIdx] = useState(0)
  const [showMatrix, setShowMatrix] = useState(false)

  const activeObj = OBJECTIONS[objIdx]

  const chooseCommission = (name: string) => {
    appStore.set((s) => ({ selectedCommission: name, commissionsChecked: s.commissionsChecked + 1 }))
    acoustic.confirm()
    recordInteraction()
    notify(`Selected ${name} — pre-loaded into Deal Room`)
    sayWhisper('DEAL ROOM', `${name} locked into your dossier. Pick your launch horizon below and we’re rolling.`)
    scrollToSection('concierge')
  }

  return (
    <section id="commissions" className="section" data-section="commissions">
      <div className="container">
        <div className="section-header reveal" data-ep="05" data-jp="値段" data-world-hit>
          <div>
            <p className="eyebrow">EP.05 — The Price · Objections &amp; Commissions</p>
            <h2 className="section-title">
              Fixed scope. <em>Asymmetric upside.</em>
            </h2>
          </div>

          <div className="commission-head-right">
            <p className="section-aside">
              Zero junior handoffs, zero billable-hour padding, and zero mystery deliverables. First, let’s address what
              you’re probably thinking.
            </p>
            <div className="seg-pill" role="group" aria-label="Display currency">
              {(['USD', 'EUR', 'MAD'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  id={`currency-${code.toLowerCase()}`}
                  className={currency === code ? 'is-active' : ''}
                  onClick={() => {
                    appStore.set((s) => ({ currency: code, commissionsChecked: s.commissionsChecked + 1 }))
                    acoustic.tap()
                    recordInteraction()
                    const msg: Record<CurrencyCode, string> = {
                      USD: 'USD pricing active — benchmarked at <1/3 the cost of a single SF senior hire.',
                      EUR: 'EUR pricing active — 1-hour overlap with Paris, London, Berlin, and Amsterdam.',
                      MAD: 'Casablanca DH mode engaged — Silicon Valley engineering, zero timezone drama.',
                    }
                    sayWhisper(`CURRENCY · ${code}`, msg[code])
                  }}
                >
                  {CURRENCIES[code].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <SalesPin sectionKey="commissions" />

        {/* Pre-Emptive Founder Objection Guillotine */}
        <div className="objection-card reveal">
          <div className="objection-card__head">
            <div>
              <span className="objection-card__kicker">THE UNSPOKEN OBJECTION GUILLOTINE</span>
              <h3>Let’s save us both 25 minutes of polite Zoom dancing.</h3>
            </div>
            <button
              type="button"
              id="toggle-comparison-matrix-btn"
              className={`switch-chip ${showMatrix ? 'is-on' : ''}`}
              onClick={() => {
                const next = !showMatrix
                setShowMatrix(next)
                acoustic.tap(1.08)
                recordInteraction()
              }}
              aria-expanded={showMatrix}
            >
              <span className="switch-chip__dot" />
              {showMatrix ? 'Hide Agency Comparison' : 'Compare vs. Agency & 3 Hires'}
            </button>
          </div>

          <div className="objection-tabs" role="tablist" aria-label="Common founder objections">
            {OBJECTIONS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`objection-tab-${item.id}`}
                aria-selected={objIdx === idx}
                className={`objection-tab ${objIdx === idx ? 'is-active' : ''}`}
                onClick={() => {
                  setObjIdx(idx)
                  acoustic.tap(0.95 + idx * 0.05)
                  recordInteraction()
                  appStore.set((s) => ({ commissionsChecked: s.commissionsChecked + 1 }))
                  sayWhisper('SKEPTICISM KILLED', item.punchline)
                }}
              >
                <span>0{idx + 1}</span>
                <strong>{item.shortTag}</strong>
              </button>
            ))}
          </div>

          <div className="objection-body" key={activeObj.id}>
            <div className="objection-body__q">{activeObj.question}</div>
            <p className="objection-body__punch">{activeObj.punchline}</p>
            <p className="objection-body__ans">{activeObj.answer}</p>
            <span className="objection-body__proof">✦ {activeObj.proofMetric}</span>
          </div>

          {showMatrix && (
            <div className="comparison-table-wrap">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Execution Dimension</th>
                    <th>12-Person Agency</th>
                    <th>3 Separate Freelancers</th>
                    <th className="is-saad-col">Saad Bhalil · Principal</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((r) => (
                    <tr key={r.criterion}>
                      <td>{r.criterion}</td>
                      <td>{r.agency}</td>
                      <td>{r.threeHires}</td>
                      <td className="is-saad-col">{r.saad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 3D-Tilting Multi-Currency Commission Cards */}
        <div className="commissions-grid reveal">
          {COMMISSIONS.map((item) => (
            <TiltCard key={item.id} maxTilt={5}>
              <article
                className={`commission-card ${item.featured ? 'is-featured' : ''}`}
                onMouseEnter={() => {
                  appStore.set((s) => ({ commissionsChecked: s.commissionsChecked + 1 }))
                }}
              >
                <div className="commission-card__top">
                  <span className="commission-card__tier">{item.tier}</span>
                  {item.badge && <span className="commission-card__badge">{item.badge}</span>}
                </div>

                <h3 className="commission-card__name">{item.name}</h3>
                <p className="commission-card__summary">{item.summary}</p>

                <div className="commission-card__price">
                  <strong>{formatPrice(item.usdPrice, currency)}</strong>
                  <span>{item.cadence}</span>
                </div>

                <div className="commission-card__payback">{item.paybackNote}</div>

                <ul className="commission-card__list">
                  {item.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  id={`select-commission-${item.id}`}
                  className={`btn-luxe ${item.featured ? 'btn-luxe--primary' : 'btn-luxe--ghost'} commission-card__cta`}
                  onClick={() => chooseCommission(item.name)}
                >
                  <span>{item.cta}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            </TiltCard>
          ))}
        </div>

        <div className="guarantee-strip reveal">
          <span className="guarantee-strip__tag">10× Risk Reversal</span>
          <p>{GUARANTEE}</p>
        </div>
      </div>
    </section>
  )
}
