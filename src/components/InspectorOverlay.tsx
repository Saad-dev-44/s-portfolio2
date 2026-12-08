import { useEffect, useRef } from 'react'
import { appStore, useStore } from '../core/state'

/**
 * Clean Architectural Caliper Inspector (key: I or via ⌘K).
 * Measures live bounding boxes and computed typography on hover.
 */
export function InspectorOverlay() {
  const on = useStore(appStore, (s) => s.inspector)
  const boxRef = useRef<HTMLDivElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('is-inspecting', on)
    if (!on) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
        if (!el || !boxRef.current || !tagRef.current || el.closest('.inspector-pill')) return
        const r = el.getBoundingClientRect()
        boxRef.current.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`
        boxRef.current.style.width = `${r.width}px`
        boxRef.current.style.height = `${r.height}px`
        const cls = typeof el.className === 'string' ? el.className.split(' ').filter(Boolean)[0] : ''
        const cs = getComputedStyle(el)
        tagRef.current.textContent = `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''} · ${Math.round(r.width)}×${Math.round(r.height)} · ${cs.fontSize}`
        tagRef.current.style.transform = `translate3d(${Math.max(12, Math.min(r.left, window.innerWidth - 290))}px, ${Math.max(8, r.top - 28)}px, 0)`
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.classList.remove('is-inspecting')
    }
  }, [on])

  if (!on) return null
  return (
    <>
      <div ref={boxRef} className="inspector-box" aria-hidden="true" />
      <div ref={tagRef} className="inspector-tag" aria-hidden="true" />
      <div className="inspector-pill">
        <span>Architectural Caliper Active</span>
        <button type="button" onClick={() => appStore.set({ inspector: false })}>
          Exit (I)
        </button>
      </div>
    </>
  )
}
