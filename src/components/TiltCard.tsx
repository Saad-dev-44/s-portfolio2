import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react'

interface TiltCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  maxTilt?: number
  as?: 'div' | 'article' | 'button'
}

/**
 * Spring-damped 3D physical hardware plate with pointer-tracked metallic foil sheen.
 * Automatically disables tilt on touch screens and prefers-reduced-motion.
 */
export function TiltCard({ children, className = '', maxTilt = 5.5, onPointerMove, onPointerLeave, ...rest }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e)
    if (e.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (0.5 - py) * maxTilt * 2
    const ry = (px - 0.5) * maxTilt * 2

    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    el.style.setProperty('--glare', '1')
  }

  const handleLeave = (e: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e)
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--glare', '0')
  }

  return (
    <div
      ref={ref}
      className={`tilt-plate ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      <span className="tilt-plate__glare" aria-hidden="true" />
      {children}
    </div>
  )
}
