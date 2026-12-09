import { SALES_XRAY } from '../data/portfolio'
import { appStore, toggleSalesXray, useStore } from '../core/state'
import { acoustic } from '../core/sound'

interface SalesPinProps {
  sectionKey: keyof typeof SALES_XRAY
}

/**
 * Self-aware conversion teardown note revealed when Sales Psychology X-Ray (S) is enabled.
 * Proves sales mastery by showing the visitor the exact persuasion mechanic operating on them.
 */
export function SalesPin({ sectionKey }: SalesPinProps) {
  const salesXray = useStore(appStore, (s) => s.salesXray)
  const note = SALES_XRAY[sectionKey]
  if (!salesXray || !note) return null

  return (
    <aside className="sales-pin" aria-label={`Sales Psychology Breakdown: ${note.mechanic}`}>
      <div className="sales-pin__top">
        <span className="sales-pin__badge">
          <i aria-hidden="true" />
          {note.number} · {note.mechanic}
        </span>
        <button
          type="button"
          className="sales-pin__close"
          onClick={() => {
            acoustic.tap(0.92)
            toggleSalesXray()
          }}
        >
          Hide X-Ray (S)
        </button>
      </div>
      <h4 className="sales-pin__title">{note.headline}</h4>
      <p className="sales-pin__body">{note.explanation}</p>
    </aside>
  )
}
