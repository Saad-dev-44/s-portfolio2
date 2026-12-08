import { useEffect, useRef } from 'react'
import { ui } from '../lib/store'

interface TrailPt {
  x: number
  y: number
  life: number
  vx: number
  vy: number
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

interface Ring {
  x: number
  y: number
  r: number
  maxR: number
  life: number
  color: string
}

interface Ember {
  x: number
  y: number
  vy: number
  vx: number
  size: number
  depth: number
  phase: number
  kind: 0 | 1 | 2
}

/**
 * SAKUGA STAGE — Full-viewport living atmospheric canvas behind the entire portfolio.
 * Renders:
 *  - Volumetric multi-chromatic energy ribbons shifting across scroll acts
 *  - Depth-layered floating glowing carbon embers (with scroll parallax)
 *  - Scroll-velocity kinetic anime speed lines along viewport edges
 *  - Fast-pointer katana light-ribbon slash trail with chromatic split
 *  - Click impact shockwave rings + flying sparks
 */
export function SakugaStage() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d', { alpha: false })
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = Math.min(1.5, window.devicePixelRatio || 1)

    const fit = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
    }
    fit()
    window.addEventListener('resize', fit)

    const trail: TrailPt[] = []
    const sparks: Spark[] = []
    const rings: Ring[] = []
    const embers: Ember[] = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -(14 + Math.random() * 34),
      vx: (Math.random() - 0.5) * 16,
      size: 1.1 + Math.random() * 2.2,
      depth: 0.35 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      kind: (i % 3) as 0 | 1 | 2,
    }))

    let mx = w * 0.5
    let my = h * 0.5
    let pmx = mx
    let pmy = my
    let lastScroll = window.scrollY
    let scrollVel = 0

    const palette = () => {
      const st = ui.get()
      if (st.overclock) return ['#ff003c', '#ffb800', '#ffffff']
      if (st.blueprint) return ['#00f0ff', '#62f6ff', '#d9ff00']
      return ['#d9ff00', '#ff003c', '#00f0ff']
    }

    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== 'mouse') return
      mx = e.clientX
      my = e.clientY
      const vx = mx - pmx
      const vy = my - pmy
      const speed = Math.hypot(vx, vy)
      pmx = mx
      pmy = my
      if (speed > 4) {
        trail.push({ x: mx, y: my, life: 1, vx, vy })
        if (trail.length > 26) trail.shift()
        if (speed > 26 && sparks.length < 90) {
          const cols = palette()
          sparks.push({
            x: mx,
            y: my,
            vx: -vx * 0.14 + (Math.random() - 0.5) * 90,
            vy: -vy * 0.14 + (Math.random() - 0.5) * 90,
            life: 1,
            maxLife: 0.35 + Math.random() * 0.25,
            color: cols[Math.random() > 0.4 ? 0 : 1],
            size: 1.4 + Math.random() * 1.6,
          })
        }
      }
    }

    const onDown = (e: PointerEvent) => {
      if (reduced) return
      const cols = palette()
      rings.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 130, life: 1, color: cols[0] })
      rings.push({ x: e.clientX, y: e.clientY, r: 2, maxR: 92, life: 0.85, color: cols[1] })
      for (let i = 0; i < 14; i++) {
        if (sparks.length > 110) break
        const a = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.35
        const spd = 95 + Math.random() * 210
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1,
          maxLife: 0.36 + Math.random() * 0.32,
          color: cols[i % 3],
          size: 1.5 + Math.random() * 2,
        })
      }
    }

    const onScroll = () => {
      const cur = window.scrollY
      const delta = cur - lastScroll
      lastScroll = cur
      scrollVel = Math.max(-2400, Math.min(2400, scrollVel * 0.5 + delta * 18))
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })

    let raf = 0
    let last = performance.now()
    let t = 0

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const st = ui.get()
      const spdMul = st.overclock ? 2.5 : 1.0
      t += (reduced ? 0.08 : dt) * spdMul
      scrollVel *= Math.pow(0.04, dt)

      const docH = Math.max(1, document.documentElement.scrollHeight - h)
      const sp = Math.max(0, Math.min(1, window.scrollY / docH))
      const cols = palette()

      ctx.save()
      ctx.scale(dpr, dpr)

      // 1. Deep forged abyssal base
      ctx.fillStyle = st.overclock ? '#070204' : st.blueprint ? '#020914' : '#040508'
      ctx.fillRect(0, 0, w, h)

      // 2. Volumetric multi-chromatic anime atmospheric light shafts
      ctx.globalCompositeOperation = 'lighter'

      const orb1x = w * (0.76 - sp * 0.42) + Math.sin(t * 0.42) * 70
      const orb1y = h * (0.24 + Math.cos(t * 0.35) * 0.12)
      const g1 = ctx.createRadialGradient(orb1x, orb1y, 0, orb1x, orb1y, Math.max(w, h) * 0.58)
      if (st.overclock) {
        g1.addColorStop(0, 'rgba(255, 0, 60, 0.22)')
        g1.addColorStop(0.45, 'rgba(255, 120, 0, 0.07)')
        g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else if (st.blueprint) {
        g1.addColorStop(0, 'rgba(0, 240, 255, 0.16)')
        g1.addColorStop(0.5, 'rgba(0, 120, 255, 0.05)')
        g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else {
        g1.addColorStop(0, 'rgba(217, 255, 0, 0.11)')
        g1.addColorStop(0.4, 'rgba(0, 240, 255, 0.055)')
        g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, w, h)

      const orb2x = w * (0.14 + sp * 0.55) + Math.cos(t * 0.38) * 65
      const orb2y = h * (0.78 - Math.sin(t * 0.31) * 0.14)
      const g2 = ctx.createRadialGradient(orb2x, orb2y, 0, orb2x, orb2y, Math.max(w, h) * 0.52)
      if (st.overclock) {
        g2.addColorStop(0, 'rgba(255, 184, 0, 0.18)')
        g2.addColorStop(0.5, 'rgba(255, 0, 60, 0.06)')
        g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else if (st.blueprint) {
        g2.addColorStop(0, 'rgba(217, 255, 0, 0.08)')
        g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else {
        g2.addColorStop(0, 'rgba(255, 0, 60, 0.14)')
        g2.addColorStop(0.45, 'rgba(255, 0, 60, 0.035)')
        g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, w, h)

      // 3. Diagonal sweeping sakuga energy beams
      ctx.save()
      ctx.translate(w * 0.5, h * 0.5)
      ctx.rotate(-0.42 + sp * 0.14)
      for (let i = 0; i < 3; i++) {
        const yOff = ((t * (28 + i * 16) + i * 260) % (h * 1.9)) - h * 0.95
        const beamH = 1.2 + i * 0.8
        const lg = ctx.createLinearGradient(-w, yOff, w, yOff)
        lg.addColorStop(0, 'rgba(0,0,0,0)')
        lg.addColorStop(0.35, i === 1 ? 'rgba(255, 0, 60, 0.12)' : i === 2 ? 'rgba(0, 240, 255, 0.11)' : 'rgba(217, 255, 0, 0.1)')
        lg.addColorStop(0.65, i === 1 ? 'rgba(255, 0, 60, 0.12)' : i === 2 ? 'rgba(0, 240, 255, 0.11)' : 'rgba(217, 255, 0, 0.1)')
        lg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = lg
        ctx.fillRect(-w, yOff, w * 2, beamH)
      }
      ctx.restore()

      // 4. Floating glowing embers with parallax
      if (!reduced) {
        for (const e of embers) {
          e.y += (e.vy * spdMul - scrollVel * 0.08 * e.depth) * dt
          e.x += (e.vx + Math.sin(t * 1.4 + e.phase) * 14) * dt
          if (e.y < -20) {
            e.y = h + 20
            e.x = Math.random() * w
          } else if (e.y > h + 20) {
            e.y = -20
            e.x = Math.random() * w
          }
          if (e.x < -20) e.x = w + 20
          if (e.x > w + 20) e.x = -20

          const alpha = (0.28 + 0.38 * Math.sin(t * 2.6 + e.phase)) * e.depth
          ctx.fillStyle = cols[e.kind]
          ctx.globalAlpha = Math.max(0.06, alpha)
          ctx.fillRect(e.x, e.y, e.size, e.size * (1 + Math.min(7, Math.abs(scrollVel) * 0.004)))
        }
        ctx.globalAlpha = 1
      }

      // 5. Kinetic anime scroll speed-lines along viewport edges
      const absVel = Math.abs(scrollVel)
      if (!reduced && absVel > 120) {
        const intensity = Math.min(1, (absVel - 120) / 900)
        const count = Math.floor(8 + intensity * 18)
        for (let i = 0; i < count; i++) {
          const leftSide = i % 2 === 0
          const sx = leftSide ? Math.random() * (w * 0.14) : w - Math.random() * (w * 0.14)
          const sy = Math.random() * h
          const len = (40 + Math.random() * 140) * intensity
          ctx.strokeStyle = i % 3 === 0 ? cols[1] : cols[0]
          ctx.globalAlpha = 0.16 * intensity
          ctx.lineWidth = 1 + Math.random() * 1.2
          ctx.beginPath()
          ctx.moveTo(sx, sy)
          ctx.lineTo(sx, sy + (scrollVel > 0 ? len : -len))
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }

      // 6. Cursor katana light-ribbon slash with chromatic RGB split
      if (trail.length > 1) {
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= dt * 3.8
          if (trail[i].life <= 0) trail.splice(i, 1)
        }
        if (trail.length > 1) {
          // Crimson offset echo
          ctx.lineCap = 'round'
          for (let i = 1; i < trail.length; i++) {
            const a = trail[i - 1]
            const b = trail[i]
            const frac = i / trail.length
            const lw = Math.max(0.6, frac * 4.5 * b.life)
            ctx.strokeStyle = cols[1]
            ctx.globalAlpha = b.life * 0.42
            ctx.lineWidth = lw
            ctx.beginPath()
            ctx.moveTo(a.x - 3, a.y - 1)
            ctx.lineTo(b.x - 3, b.y - 1)
            ctx.stroke()

            ctx.strokeStyle = cols[2]
            ctx.globalAlpha = b.life * 0.36
            ctx.beginPath()
            ctx.moveTo(a.x + 3, a.y + 1)
            ctx.lineTo(b.x + 3, b.y + 1)
            ctx.stroke()

            ctx.strokeStyle = cols[0]
            ctx.globalAlpha = b.life * 0.85
            ctx.lineWidth = lw * 0.65
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
          ctx.globalAlpha = 1
        }
      }

      // 7. Click shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]
        r.life -= dt * 2.4
        r.r += (r.maxR - r.r) * (1 - Math.exp(-dt * 11))
        if (r.life <= 0) {
          rings.splice(i, 1)
          continue
        }
        ctx.strokeStyle = r.color
        ctx.globalAlpha = r.life * 0.65
        ctx.lineWidth = 1.6 * r.life
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // 8. Impact sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spk = sparks[i]
        spk.life -= dt / spk.maxLife
        if (spk.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        spk.vx *= Math.pow(0.08, dt)
        spk.vy = spk.vy * Math.pow(0.08, dt) + 210 * dt
        spk.x += spk.vx * dt
        spk.y += spk.vy * dt
        ctx.strokeStyle = spk.color
        ctx.globalAlpha = spk.life
        ctx.lineWidth = spk.size * spk.life
        ctx.beginPath()
        ctx.moveTo(spk.x, spk.y)
        ctx.lineTo(spk.x - spk.vx * 0.025, spk.y - spk.vy * 0.025)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.restore()
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return <canvas ref={ref} className="sakuga-stage" aria-hidden="true" />
}
