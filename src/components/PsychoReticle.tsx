import { useEffect, useRef } from 'react'
import { appStore, useStore } from '../core/state'

/**
 * 60fps Zero-Rerender Mecha Sniper Target-Lock Reticle (desktop fine pointer only).
 * Snaps tighter and flips to LOCKED // EXECUTE on interactive elements.
 */
export function PsychoReticle() {
  const ref = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const psycho = useStore(appStore, (s) => s.psycho)
  const killCount = useStore(appStore, (s) => s.killCount)

  useEffect(() => {
    const el = ref.current
    const lbl = labelRef.current
    if (!el || !lbl) return
    if (!window.matchMedia('(pointer: fine)').matches) return

    let x = -200
    let y = -200
    let locked = false
    let down = false

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const t = e.target as HTMLElement | null
      const hit = Boolean(t?.closest('button, a, input, textarea, .suite-canvas, .twin-canvas'))
      if (hit !== locked) {
        locked = hit
        el.classList.toggle('is-locked', locked)
      }
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      lbl.textContent = locked ? 'LOCK // 28MS' : `${Math.round(x)},${Math.round(y)}`
    }

    const onDown = () => {
      down = true
      el.classList.add('is-firing')
    }
    const onUp = () => {
      if (!down) return
      down = false
      el.classList.remove('is-firing')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`psycho-reticle ${psycho ? 'is-psycho' : ''}`}
      aria-hidden="true"
    >
      <i className="psycho-reticle__c psycho-reticle__c--tl" />
      <i className="psycho-reticle__c psycho-reticle__c--tr" />
      <i className="psycho-reticle__c psycho-reticle__c--bl" />
      <i className="psycho-reticle__c psycho-reticle__c--br" />
      <span className="psycho-reticle__dot" />
      <span ref={labelRef} className="psycho-reticle__tag">
        P99 28MS
      </span>
      {killCount > 0 && <b className="psycho-reticle__kills">×{killCount}</b>}
    </div>
  )
}
