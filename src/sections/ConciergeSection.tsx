import { useMemo, useState } from 'react'
import { CONCIERGE_OPTIONS, SAAD } from '../data/portfolio'
import { appStore, notify, recordInteraction, sayWhisper, useStore } from '../core/state'
import { acoustic } from '../core/sound'
import { SalesPin } from '../components/SalesPin'

export function ConciergeSection() {
  const selectedCommission = useStore(appStore, (s) => s.selectedCommission)

  const [objectiveId, setObjectiveId] = useState<string>(CONCIERGE_OPTIONS.objectives[0].id)
  const [budget, setBudget] = useState<string>(CONCIERGE_OPTIONS.budgets[1])
  const [timeline, setTimeline] = useState<string>(CONCIERGE_OPTIONS.timelines[1])
  const [selectedChips, setSelectedChips] = useState<string[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')

  const refCode = useMemo(() => `SB-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, [])

  const activeObj = CONCIERGE_OPTIONS.objectives.find((o) => o.id === objectiveId) ?? CONCIERGE_OPTIONS.objectives[0]
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  const toggleChip = (chip: string) => {
    acoustic.tap(1.05)
    recordInteraction()
    setSelectedChips((prev) => (prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]))
  }

  const memoText = useMemo(() => {
    const contextParts = [...selectedChips, notes.trim()].filter(Boolean)
    const lines = [
      `COMMISSION DOSSIER // ${refCode}`,
      `────────────────────────────────────────────`,
      `Client:     ${name.trim() || 'Pending'} <${email.trim() || 'pending@company.com'}>`,
      `Objective:  ${activeObj.label}`,
      `Tier Fit:   ${selectedCommission || activeObj.recommendedTier}`,
      `Allocation: ${budget}`,
      `Horizon:    ${timeline}`,
      `Est. ROI:   ${activeObj.payback}`,
      contextParts.length ? `\nBottlenecks / Context:\n• ${contextParts.join('\n• ')}` : null,
      `\nPrescribed Week-1 Execution:`,
      `${activeObj.plan}`,
    ]
    return lines.filter(Boolean).join('\n')
  }, [refCode, name, email, activeObj, selectedCommission, budget, timeline, selectedChips, notes])

  const sendViaWhatsApp = () => {
    acoustic.confirm()
    recordInteraction()
    sayWhisper('DIRECT WHATSAPP', 'Opening WhatsApp with your structured engineering brief pre-loaded.')
    window.open(`https://wa.me/${SAAD.whatsapp}?text=${encodeURIComponent(memoText)}`, '_blank', 'noopener,noreferrer')
  }

  const sendViaEmail = () => {
    acoustic.confirm()
    recordInteraction()
    sayWhisper('DISPATCHING', 'Opening your mail client with the structured engineering brief pre-loaded. Expect a direct reply < 24h.')
    const subject = `${refCode} · ${activeObj.label}${name.trim() ? ` — ${name.trim()}` : ''}`
    window.location.href = `mailto:${SAAD.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(memoText)}`
  }

  const copyMemo = async () => {
    acoustic.tap(1.12)
    recordInteraction()
    try {
      await navigator.clipboard.writeText(memoText)
      notify('Executive dossier copied to clipboard')
      sayWhisper('COPIED', 'Dossier in clipboard — paste it into Slack, email, or your co-founder’s DMs.')
    } catch {
      notify('Select the dossier text on the right to copy')
    }
  }

  const copyDirectEmail = async () => {
    acoustic.tap(1.08)
    try {
      await navigator.clipboard.writeText(SAAD.email)
      notify(`Copied ${SAAD.email}`)
      sayWhisper('DIRECT LINE', `Copied ${SAAD.email} — zero gatekeepers, goes straight to Saad’s phone.`)
    } catch {
      notify(SAAD.email)
    }
  }

  return (
    <section id="concierge" className="section" data-section="concierge">
      <div className="container">
        <div className="section-header reveal" data-ep="06" data-jp="契約" data-world-hit>
          <div>
            <p className="eyebrow">EP.06 — The Deal · Executive Deal Room</p>
            <h2 className="section-title">
              Skip the 4-call sales funnel. <em>Author your brief in 30s.</em>
            </h2>
          </div>
          <p className="section-aside">
            Configure your objective below to auto-generate a Week-1 engineering prescription. I read every dossier
            personally and reply with concrete architecture notes within 24 hours.
          </p>
        </div>

        <SalesPin sectionKey="concierge" />

        <div className="concierge-grid reveal">
          <div className="concierge-form">
            <div className="form-group">
              <span className="form-label">01 · Primary Objective</span>
              <div className="choice-grid">
                {CONCIERGE_OPTIONS.objectives.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    id={`obj-${obj.id}`}
                    className={`choice-pill ${objectiveId === obj.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setObjectiveId(obj.id)
                      acoustic.tap()
                      recordInteraction()
                      sayWhisper('PRESCRIPTION', `Recommended: ${obj.recommendedTier} · Payback horizon: ${obj.payback}.`)
                    }}
                  >
                    {obj.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">02 · Target Allocation</span>
              <div className="choice-row">
                {CONCIERGE_OPTIONS.budgets.map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`choice-pill ${budget === b ? 'is-active' : ''}`}
                    onClick={() => {
                      setBudget(b)
                      acoustic.tap()
                      recordInteraction()
                    }}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">03 · Launch Horizon</span>
              <div className="choice-row">
                {CONCIERGE_OPTIONS.timelines.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`choice-pill ${timeline === t ? 'is-active' : ''}`}
                    onClick={() => {
                      setTimeline(t)
                      acoustic.tap()
                      recordInteraction()
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">04 · Quick Symptom Tags (Optional)</span>
              <div className="choice-row">
                {CONCIERGE_OPTIONS.quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className={`choice-pill choice-pill--tag ${selectedChips.includes(chip) ? 'is-active' : ''}`}
                    onClick={() => toggleChip(chip)}
                  >
                    {selectedChips.includes(chip) ? '✓ ' : '+ '}
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row-2">
              <label className="input-field" htmlFor="client-name">
                <span>Your Name &amp; Company</span>
                <input
                  id="client-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer · Acme"
                  autoComplete="name"
                />
              </label>

              <label className="input-field" htmlFor="client-email">
                <span>Work Email</span>
                <input
                  id="client-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@acme.com"
                  autoComplete="email"
                />
              </label>
            </div>

            <label className="input-field" htmlFor="client-notes">
              <span>URL, Repo, or Specific Bottleneck (Optional)</span>
              <textarea
                id="client-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Link to current site, MRR target, or what’s keeping you up at night…"
              />
            </label>
          </div>

          <aside className="memo-card" aria-label="Live executive commission dossier">
            <div className="memo-card__header">
              <div>
                <span className="memo-card__kicker">LIVE ARCHITECTURE DOSSIER</span>
                <strong className="memo-card__ref">{refCode}</strong>
              </div>
              <span className={`memo-card__status ${emailValid ? 'is-ready' : ''}`}>
                {emailValid ? '● Ready to Dispatch' : 'Configuring'}
              </span>
            </div>

            <div className="memo-card__prescription">
              <div>
                <span>Recommended Entry</span>
                <strong>{selectedCommission || activeObj.recommendedTier}</strong>
              </div>
              <div>
                <span>Payback Window</span>
                <strong>{activeObj.payback}</strong>
              </div>
            </div>

            <pre className="memo-card__pre">{memoText}</pre>

            <div className="memo-card__actions">
              <button type="button" id="dispatch-whatsapp-btn" className="btn-luxe btn-luxe--primary" onClick={sendViaWhatsApp}>
                <span>Send via WhatsApp</span>
                <span aria-hidden="true">→</span>
              </button>
              <button type="button" id="dispatch-memo-btn" className="btn-luxe btn-luxe--ghost" onClick={sendViaEmail}>
                Email Brief
              </button>
              <button type="button" id="copy-memo-btn" className="btn-luxe btn-luxe--ghost" onClick={copyMemo}>
                Copy Text
              </button>
            </div>

            <div className="memo-card__direct">
              <span>Direct inbox:</span>
              <button type="button" id="copy-direct-email-btn" onClick={copyDirectEmail}>
                {SAAD.email} ⧉
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}