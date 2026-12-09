import { useEffect, useRef, useState } from 'react'
import {
  appStore,
  focusDistrict,
  notify,
  recordSkyExecution,
  sayWhisper,
  scrollToSection,
  spawnSfx,
  useStore,
  type FinishId,
} from '../core/state'
import { acoustic } from '../core/sound'
import type { LandmarkId, World, WorldMode } from './World'

const SECTION_ORDER = ['hero', 'simulator', 'suites', 'architecture', 'commissions', 'concierge', 'colophon']

const MODE_OF: Record<FinishId, WorldMode> = { obsidian: 'sunset', neon: 'night', titanium: 'blood' }

export const ISLAND_LABELS: { id: LandmarkId; ep: string; title: string; jp: string; target: string | null; spec: string }[] = [
  { id: 'minaret', ep: 'HQ', title: 'Casablanca', jp: '本部', target: null, spec: '33.57°N · GMT+1 · Direct Principal Seat' },
  { id: 'river', ep: 'EP.02', title: 'The Leak', jp: '漏れ', target: 'simulator', spec: 'Partitioned Event Stream · Funnel Loss Model' },
  { id: 'labs', ep: 'EP.03', title: 'Live Fire', jp: '実弾', target: 'suites', spec: 'Kafka HLL · Chaos Mesh · Adam MLP · Bayesian CRO' },
  { id: 'stack', ep: 'EP.04', title: 'The Tower', jp: '塔', target: 'architecture', spec: '4-Slab Vertical Stack · Zero Team Handoff' },
  { id: 'vault', ep: 'EP.05', title: 'The Price', jp: '値段', target: 'commissions', spec: 'Fixed-Scope Commissions · 10× ROI Anchor' },
  { id: 'lighthouse', ep: 'EP.06', title: 'The Deal', jp: '契約', target: 'concierge', spec: '30-Second Dossier · < 24h Architect Reply' },
]

export function WorldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const linesRef = useRef<HTMLCanvasElement>(null)
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([])
  const worldRef = useRef<World | null>(null)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const heroChaos = useStore(appStore, (s) => s.heroChaos)
  const finish = useStore(appStore, (s) => s.finish)
  const exploded = useStore(appStore, (s) => s.stackExploded)
  const orbitMode = useStore(appStore, (s) => s.orbitMode)
  const orbitDistrict = useStore(appStore, (s) => s.orbitDistrict)
  const overdrive = useStore(appStore, (s) => s.overdrive)
  const psycho = useStore(appStore, (s) => s.psycho)

  useEffect(() => {
    const canvas = canvasRef.current
    const lines = linesRef.current
    if (!canvas || !lines) return
    let world: World | null = null
    let disposed = false
    const lctx = lines.getContext('2d')!
    let velocity = 0
    let lastY = window.scrollY
    let labelFade = 1
    let dragging = false
    let dragX = 0
    let dragY = 0
    let dragMoved = 0

    const pt = { x: 0, y: 0, visible: false }

    const computeStation = () => {
      const vh = window.innerHeight
      const anchor = window.scrollY + vh * 0.45
      const tops: number[] = []
      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id)
        if (el) tops.push(el.getBoundingClientRect().top + window.scrollY)
        else tops.push(tops.length ? tops[tops.length - 1] + vh : 0)
      }
      let i = 0
      while (i < tops.length - 1 && anchor >= tops[i + 1]) i++
      if (i >= tops.length - 1) return tops.length - 1
      const span = Math.max(1, tops[i + 1] - tops[i])
      const f = (anchor - tops[i]) / span
      return i + Math.min(1, Math.max(0, (f - 0.5) / 0.5))
    }

    const drawSpeedLines = (strength: number, bloodTint: boolean) => {
      const w = lines.width, h = lines.height
      lctx.clearRect(0, 0, w, h)
      if (strength < 0.04) return
      const cx = w * 0.5, cy = h * 0.5
      const R = Math.hypot(w, h) * 0.6
      lctx.fillStyle = bloodTint
        ? `rgba(220, 16, 12, ${Math.min(0.65, strength * 0.72)})`
        : `rgba(10, 6, 8, ${Math.min(0.85, strength)})`
      const n = 110
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.05
        const r0 = R * (0.42 + Math.random() * 0.22)
        const wd = 0.004 + Math.random() * 0.01
        lctx.beginPath()
        lctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0)
        lctx.lineTo(cx + Math.cos(a - wd) * R, cy + Math.sin(a - wd) * R)
        lctx.lineTo(cx + Math.cos(a + wd) * R, cy + Math.sin(a + wd) * R)
        lctx.closePath()
        lctx.fill()
      }
    }

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      world?.resize(w, h)
      lines.width = Math.floor(w * 0.5)
      lines.height = Math.floor(h * 0.5)
    }

    import('./World')
      .then(({ World: WorldClass }) => {
        if (disposed) return
        try {
          world = new WorldClass(canvas, { mobile: window.innerWidth < 760 })
        } catch (err) {
          console.warn('World failed to boot', err)
          setFailed(true)
          return
        }
        worldRef.current = world
        const snap = appStore.get()
        world.setMode(MODE_OF[snap.finish])
        world.setChaos(snap.heroChaos)
        world.setExploded(snap.stackExploded)
        world.setOverdrive(snap.overdrive)
        world.setPsycho(snap.psycho)
        world.setOrbitMode(snap.orbitMode)
        resize()
        world.setStation(computeStation())
        world.onFrame = (wd) => {
          const snapNow = appStore.get()
          const y = window.scrollY
          const dy = Math.abs(y - lastY)
          lastY = y
          const targetVel = Math.max(Math.min(1, dy / 90), snapNow.overdrive || snapNow.psycho ? 0.19 : 0)
          velocity += (targetVel - velocity) * 0.18
          drawSpeedLines(velocity * 0.9, snapNow.psycho)

          const vh = window.innerHeight
          const heroVis = 1 - Math.min(1, Math.max(0, (y - vh * 0.15) / (vh * 0.45)))
          const doc = document.documentElement.scrollHeight
          const endVis = Math.min(1, Math.max(0, (y + vh * 1.6 - doc) / (vh * 0.6)))
          const targetFade = snapNow.orbitMode ? 1 : Math.max(heroVis, endVis)
          labelFade += (targetFade - labelFade) * 0.22
          ISLAND_LABELS.forEach((l, i) => {
            const el = labelRefs.current[i]
            if (!el) return
            wd.project(l.id, pt)
            const show = pt.visible && labelFade > 0.02
            el.style.opacity = show ? String(labelFade) : '0'
            el.style.pointerEvents = show && labelFade > 0.5 ? 'auto' : 'none'
            el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`
          })
        }
        world.start()
        setReady(true)
      })
      .catch(() => setFailed(true))

    const onScroll = () => world?.setStation(computeStation())
    const onPointerDown = (e: PointerEvent) => {
      if (!appStore.get().orbitMode) return
      const t = e.target as HTMLElement
      if (t.closest('button, a, [data-no-orbit]')) return
      dragging = true
      dragX = e.clientX
      dragY = e.clientY
      dragMoved = 0
    }
    const onPointer = (e: PointerEvent) => {
      world?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
      if (dragging && appStore.get().orbitMode) {
        const dx = e.clientX - dragX
        const dy = e.clientY - dragY
        dragX = e.clientX
        dragY = e.clientY
        dragMoved += Math.abs(dx) + Math.abs(dy)
        world?.orbitDrag(dx, dy)
      }
    }
    const onPointerUp = () => {
      dragging = false
    }
    const onWheel = (e: WheelEvent) => {
      if (!appStore.get().orbitMode) return
      e.preventDefault()
      world?.orbitZoom(e.deltaY)
    }
    const onClick = (e: MouseEvent) => {
      if (dragMoved > 8) {
        dragMoved = 0
        return
      }
      const t = e.target as HTMLElement
      if (!t || t.closest('button, a, input, textarea, select, label, canvas:not(.world-canvas), [data-no-pulse]')) return
      if (!appStore.get().orbitMode && !t.closest('[data-world-hit]')) return
      world?.pulse()
      world?.triggerImpact(0.55)
      acoustic.impact()
      const px = Math.round((e.clientX / Math.max(1, window.innerWidth)) * 100)
      const py = Math.round((e.clientY / Math.max(1, window.innerHeight)) * 100)
      recordSkyExecution(Math.min(86, Math.max(14, px)), Math.min(82, Math.max(18, py)))
    }
    const onVis = () => {
      if (!world) return
      if (document.hidden) world.stop()
      else world.start()
    }

    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('click', onClick)
    document.addEventListener('visibilitychange', onVis)
    const ro = new ResizeObserver(onScroll)
    ro.observe(document.body)

    return () => {
      disposed = true
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('click', onClick)
      document.removeEventListener('visibilitychange', onVis)
      ro.disconnect()
      world?.dispose()
      worldRef.current = null
    }
  }, [])

  useEffect(() => {
    worldRef.current?.setChaos(heroChaos)
  }, [heroChaos])
  useEffect(() => {
    worldRef.current?.setMode(MODE_OF[finish])
  }, [finish])
  useEffect(() => {
    worldRef.current?.setExploded(exploded)
  }, [exploded])
  useEffect(() => {
    worldRef.current?.setOrbitMode(orbitMode)
  }, [orbitMode])
  useEffect(() => {
    if (orbitMode) {
      worldRef.current?.focusLandmark(orbitDistrict)
    }
  }, [orbitDistrict, orbitMode])
  useEffect(() => {
    worldRef.current?.setOverdrive(overdrive)
  }, [overdrive])
  useEffect(() => {
    worldRef.current?.setPsycho(psycho)
  }, [psycho])

  return (
    <div
      className={`world ${ready ? 'is-ready' : ''} ${failed ? 'is-failed' : ''} ${orbitMode ? 'is-orbit' : ''}`}
      aria-hidden={false}
    >
      <canvas ref={canvasRef} className="world-canvas" aria-label="Interactive 3D island of Saad's systems" />
      <canvas ref={linesRef} className="world-lines" aria-hidden="true" />
      <div className="world-labels">
        {ISLAND_LABELS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            ref={(el) => {
              labelRefs.current[i] = el
            }}
            className={`world-label ${l.target ? '' : 'is-hq'} ${orbitMode && orbitDistrict === l.id ? 'is-focused' : ''}`}
            onClick={() => {
              acoustic.whoosh()
              if (appStore.get().orbitMode) {
                focusDistrict(l.id)
                return
              }
              if (l.target) {
                spawnSfx(l.jp, l.ep, 'cyan')
                scrollToSection(l.target)
              } else {
                worldRef.current?.pulse()
                spawnSfx('本部!', 'CASABLANCA HQ', 'acid')
                sayWhisper('HQ', 'Casablanca, 33.57°N. Same timezone as London in winter, cheaper than London always.')
                notify('Signal sent from Casablanca HQ')
              }
            }}
          >
            <span className="world-label__ep">{l.ep}</span>
            <span className="world-label__title">{l.title}</span>
            <span className="world-label__jp" aria-hidden="true">
              {l.jp}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
