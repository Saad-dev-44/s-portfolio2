import { useEffect, useRef, useState } from 'react'
import { ui, useStore } from '../lib/store'
import { sfx } from '../lib/audio'

/** CAD Blueprint inspector (B): outlines & measures every element with crosshairs. */
export function BlueprintInspector() {
  const on = useStore(ui, (s) => s.blueprint)
  const box = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('is-blueprint', on)
    if (!on) return
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
        if (!el || !box.current || !tag.current || el.closest('.bp-hud')) return
        const r = el.getBoundingClientRect()
        box.current.style.transform = `translate(${r.left}px, ${r.top}px)`
        box.current.style.width = `${r.width}px`
        box.current.style.height = `${r.height}px`
        const cls = typeof el.className === 'string' ? el.className.split(' ').filter(Boolean)[0] : ''
        const fs = getComputedStyle(el).fontSize
        tag.current.textContent = `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}  ${Math.round(r.width)}×${Math.round(r.height)}px · ${fs}`
        tag.current.style.transform = `translate(${Math.max(8, Math.min(r.left, innerWidth - 310))}px, ${Math.max(4, r.top - 26)}px)`
      })
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
    }
  }, [on])

  if (!on) return null
  return (
    <>
      <div ref={box} className="bp-box" aria-hidden="true" />
      <div ref={tag} className="bp-tag" aria-hidden="true" />
      <div className="bp-hud bp-hud--bp">
        <span className="led led--cyan led--pulse" />
        CAD WIREFRAME<span className="hide-sm"> — live box-model & typography caliper.</span>
        <button
          onClick={() => {
            ui.set({ blueprint: false })
            sfx.tick(0.8)
          }}
        >
          exit · B
        </button>
      </div>
    </>
  )
}

export function XRayHud() {
  const on = useStore(ui, (s) => s.xray)
  useEffect(() => {
    document.documentElement.classList.toggle('is-xray', on)
  }, [on])
  if (!on) return null
  return (
    <div className="bp-hud bp-hud--xr">
      <span className="led led--accent led--pulse" />
      X-RAY<span className="hide-sm"> — persuasion architecture & pricing psychology exposed.</span>
      <button
        onClick={() => {
          ui.set({ xray: false })
          sfx.tick(0.8)
        }}
      >
        exit · X
      </button>
    </div>
  )
}

/**
 * PSYCHOPATH / THERMAL OVERCLOCK MODE (P / Konami / sudo psychopath):
 * Redlines the entire Neon Carbon interface + mounts a live floating
 * performance oscilloscope measuring FPS, pointer velocity, DOM count & heap.
 */
export function OverclockHud() {
  const on = useStore(ui, (s) => s.overclock)
  const oscRef = useRef<HTMLCanvasElement>(null)
  const [tel, setTel] = useState({ fps: 60, vel: 0, dom: 0, heap: 0, x: 0, y: 0 })

  useEffect(() => {
    document.documentElement.classList.toggle('is-overclock', on)
    if (!on) return

    let raf = 0
    let last = performance.now()
    let frames = 0
    let acc = 0
    const hist: number[] = Array(64).fill(60)
    let px = 0
    let py = 0
    let lastMove = performance.now()
    let vel = 0

    const onMove = (e: PointerEvent) => {
      const now = performance.now()
      const dt = Math.max(0.008, (now - lastMove) / 1000)
      const dist = Math.hypot(e.clientX - px, e.clientY - py)
      vel = vel * 0.6 + (dist / dt) * 0.4
      px = e.clientX
      py = e.clientY
      lastMove = now
    }
    addEventListener('pointermove', onMove, { passive: true })

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = (now - last) / 1000
      last = now
      frames++
      acc += dt
      vel *= 0.92

      if (acc >= 0.16) {
        const curFps = Math.min(144, Math.round(frames / acc))
        frames = 0
        acc = 0
        hist.push(curFps)
        if (hist.length > 64) hist.shift()
        const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
        setTel({
          fps: curFps,
          vel: Math.round(vel),
          dom: document.getElementsByTagName('*').length,
          heap: mem ? Number((mem.usedJSHeapSize / 1048576).toFixed(1)) : 0,
          x: Math.round(px),
          y: Math.round(py),
        })

        const cv = oscRef.current
        const ctx = cv?.getContext('2d')
        if (cv && ctx) {
          const w = cv.width
          const h = cv.height
          ctx.clearRect(0, 0, w, h)
          ctx.strokeStyle = 'rgba(255, 56, 5, 0.2)'
          ctx.beginPath()
          ctx.moveTo(0, h * 0.5)
          ctx.lineTo(w, h * 0.5)
          ctx.stroke()

          ctx.strokeStyle = '#ff3805'
          ctx.lineWidth = 1.6
          ctx.beginPath()
          hist.forEach((v, i) => {
            const x = (i / (hist.length - 1)) * w
            const y = h - 3 - (Math.min(120, v) / 120) * (h - 6)
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          })
          ctx.stroke()
        }
      }
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      document.documentElement.classList.remove('is-overclock')
    }
  }, [on])

  if (!on) return null
  return (
    <>
      <div className="oc-scan" aria-hidden="true" />
      <div className="oc-hud" role="status" aria-label="Thermal Overclock live telemetry">
        <div className="oc-hud__top">
          <span>
            <span className="led led--bad led--pulse" /> THERMAL OVERCLOCK // 142%
          </span>
          <button
            onClick={() => {
              ui.set({ overclock: false })
              sfx.overclock(false)
            }}
          >
            COOLDOWN · P
          </button>
        </div>
        <canvas ref={oscRef} width={220} height={36} className="oc-hud__osc" aria-hidden="true" />
        <div className="oc-hud__grid">
          <div>
            <span>FPS</span>
            <b>{tel.fps}</b>
          </div>
          <div>
            <span>PTR VEL</span>
            <b>{tel.vel} px/s</b>
          </div>
          <div>
            <span>DOM</span>
            <b>{tel.dom}</b>
          </div>
          <div>
            <span>POS</span>
            <b>
              {tel.x},{tel.y}
            </b>
          </div>
        </div>
      </div>
    </>
  )
}
