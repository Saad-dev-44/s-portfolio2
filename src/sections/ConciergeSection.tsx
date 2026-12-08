import { useMemo, useState } from 'react'
import { CONCIERGE_OPTIONS, SAAD } from '../data/portfolio'
import { appStore, notify, recordInteraction, useStore } from '../core/state'
import { acoustic } from '../core/sound'

export function ConciergeSection() {
  const selectedCommission = useStore(appStore, (s) => s.selectedCommission)

  const [objectiveId, setObjectiveId] = useState<string>(CONCIERGE_OPTIONS.objectives[0].id)
  const [budget, setBudget] = useState<string>(CONCIERGE_OPTIONS.budgets[2])
  const [timeline, setTimeline] = useState<string>(CONCIERGE_OPTIONS.timelines[1])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')

  const refCode = useMemo(() => `SB-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, [])

  const activeObj = CONCIERGE_OPTIONS.objectives.find((o) => o.id === objectiveId) ?? CONCIERGE_OPTIONS.objectives[0]
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  const memoText = useMemo(() => {
    const lines = [
      `COMMISSION MEMO // ${refCode}`,
      `────────────────────────────────────────────`,
      `Client:     ${name.trim() || 'Pending'} <${email.trim() || 'pending@domain.com'}>`,
      `Objective:  ${activeObj.label}`,
      selectedCommission ? `Tier:       ${selectedCommission}` : null,
      `Allocation: ${budget}`,
      `Timeline:   ${timeline}`,
      notes.trim() ? `\nContext:\n${notes.trim()}` : null,
      `\nProposed Initial Sprint:`,
      `${activeObj.plan}`,
    ]
    return lines.filter(Boolean).join('\n')
  }, [refCode, name, email, activeObj, selectedCommission, budget, timeline, notes])

  const sendViaEmail = () => {
    acoustic.confirm()
    recordInteraction()
    const subject = `${refCode} · ${activeObj.label}${name.trim() ? ` — ${name.trim()}` : ''}`
    window.location.href = `mailto:${SAAD.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(memoText)}`
  }

  const copyMemo = async () => {
    acoustic.tap(1.12)
    recordInteraction()
    try {
      await navigator.clipboard.writeText(memoText)
      notify('Executive memo copied to clipboard')
    } catch {
      notify('Select the memo text on the right to copy')
    }
  }

  const copyDirectEmail = async () => {
    acoustic.tap(1.08)
    try {
      await navigator.clipboard.writeText(SAAD.email)
      notify(`Copied ${SAAD.email}`)
    } catch {
      notify(SAAD.email)
    }
  }

  return (
    <section id="concierge" className="section" data-section="concierge">
      <div className="container">
        <div className="section-header reveal">
          <div>
            <p className="eyebrow">05 · Commission Concierge</p>
            <h2 className="section-title">
              Configure your brief <em>in thirty seconds.</em>
            </h2>
          </div>
          <p className="section-aside">
            Select your parameters below to generate a structured engineering memo. I review every brief personally and reply with
            a concrete architectural and commercial plan within 24 hours.
          </p>
        </div>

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
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row-2">
              <label className="input-field" htmlFor="client-name">
                <span>Your Name</span>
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
              <span>Context, URL, or Bottleneck (Optional)</span>
              <textarea
                id="client-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Current stack, revenue goal, or what needs to ship first…"
              />
            </label>
          </div>

          <aside className="memo-card" aria-label="Live executive commission memo">
            <div className="memo-card__header">
              <div>
                <span className="memo-card__kicker">LIVE ARCHITECTURE DOSSIER</span>
                <strong className="memo-card__ref">{refCode}</strong>
              </div>
              <span className="memo-card__status">{emailValid ? 'Ready to Dispatch' : 'Drafting'}</span>
            </div>

            <pre className="memo-card__pre">{memoText}</pre>

            <div className="memo-card__actions">
              <button type="button" id="dispatch-memo-btn" className="btn-luxe btn-luxe--primary" onClick={sendViaEmail}>
                <span>Dispatch via Email</span>
                <span aria-hidden="true">→</span>
              </button>
              <button type="button" id="copy-memo-btn" className="btn-luxe btn-luxe--ghost" onClick={copyMemo}>
                Copy Memo
              </button>
            </div>

            <div className="memo-card__direct">
              <span>Prefer direct inbox?</span>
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
