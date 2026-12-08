import { COMMISSIONS, CURRENCIES, GUARANTEE, type CurrencyCode } from '../data/portfolio'
import { appStore, notify, recordInteraction, scrollToSection, useStore } from '../core/state'
import { acoustic } from '../core/sound'

function formatPrice(usd: number, code: CurrencyCode): string {
  const cfg = CURRENCIES[code]
  const raw = Math.round((usd * cfg.rate) / 10) * 10
  return `${cfg.symbol}${raw.toLocaleString('en-US')}${cfg.suffix ?? ''}`
}

export function CommissionsSection() {
  const currency = useStore(appStore, (s) => s.currency)

  const chooseCommission = (name: string) => {
    appStore.set({ selectedCommission: name })
    acoustic.confirm()
    recordInteraction()
    notify(`Selected ${name} — pre-loaded into Concierge`)
    scrollToSection('concierge')
  }

  return (
    <section id="commissions" className="section" data-section="commissions">
      <div className="container">
        <div className="section-header reveal">
          <div>
            <p className="eyebrow">04 · Commissions</p>
            <h2 className="section-title">
              Transparent scope. <em>Asymmetric return.</em>
            </h2>
          </div>

          <div className="commission-head-right">
            <p className="section-aside">
              Clear deliverables, fixed milestones, and direct principal execution — never handed off to junior subcontractors.
            </p>
            <div className="seg-pill" role="group" aria-label="Display currency">
              {(['USD', 'EUR', 'MAD'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  id={`currency-${code.toLowerCase()}`}
                  className={currency === code ? 'is-active' : ''}
                  onClick={() => {
                    appStore.set({ currency: code })
                    acoustic.tap()
                    recordInteraction()
                  }}
                >
                  {CURRENCIES[code].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="commissions-grid reveal">
          {COMMISSIONS.map((item) => (
            <article key={item.id} className={`commission-card ${item.featured ? 'is-featured' : ''}`}>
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
          ))}
        </div>

        <div className="guarantee-strip reveal">
          <span className="guarantee-strip__tag">Risk Reversal</span>
          <p>{GUARANTEE}</p>
        </div>
      </div>
    </section>
  )
}
