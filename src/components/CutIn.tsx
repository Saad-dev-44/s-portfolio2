import { useEffect, useState } from 'react'

export type CutInTone = 'volt' | 'crimson' | 'cyan'

interface CutInPayload {
  id: number
  kicker: string
  title: string
  tone: CutInTone
  flash?: boolean
}

let seq = 0

/**
 * Fires a razor-fast 0.6s anime sakuga cut-in banner (with optional 2-frame impact flash)
 * on dramatic state shifts: Overclock / Psychopath activation, Chaos node kills,
 * Hero Singularity detonation, or Persona deck recalibration.
 */
export function triggerCutIn(kicker: string, title: string, tone: CutInTone = 'volt', flash = false) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  window.dispatchEvent(
    new CustomEvent<CutInPayload>('sb:cutin', {
      detail: { id: ++seq, kicker, title, tone, flash },
    }),
  )
}

export function CutIn() {
  const [cur, setCur] = useState<CutInPayload | null>(null)

  useEffect(() => {
    let timer = 0
    const on = (e: Event) => {
      const d = (e as CustomEvent<CutInPayload>).detail
      setCur(d)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setCur(null), 640)
    }
    window.addEventListener('sb:cutin', on)
    return () => {
      window.removeEventListener('sb:cutin', on)
      window.clearTimeout(timer)
    }
  }, [])

  if (!cur) return null
  return (
    <div className={`cutin cutin--${cur.tone} ${cur.flash ? 'cutin--flash' : ''}`} key={cur.id} aria-hidden="true">
      {cur.flash && <div className="cutin__impact" />}
      <div className="cutin__blade">
        <div className="cutin__lines" />
        <div className="cutin__inner">
          <span className="cutin__k">{cur.kicker}</span>
          <strong className="cutin__t">{cur.title}</strong>
          <span className="cutin__ar" lang="ar">
            مْعلّم
          </span>
        </div>
      </div>
    </div>
  )
}
