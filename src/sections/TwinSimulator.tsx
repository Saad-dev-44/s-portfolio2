import { useEffect, useMemo, useRef, useState } from 'react'
import { appStore, recordInteraction, useStore } from '../core/state'
import { acoustic } from '../core/sound'

interface Particle {
  t: number
  lane: number
  speed: number
  dropped: boolean
  dropX: number
  dropY: number
  vy: number
}

function fmtMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 10_000) return `$${Math.round(n / 1000).toLocaleString('en-US')}k`
  return `$${Math.round(n).toLocaleString('en-US')}`
}

export function TwinSimulator() {
  const finish = useStore(appStore, (s) => s.finish)

  // Commercial levers
  const [visitors, setVisitors] = useState(120_000)
  const [baseCvr, setBaseCvr] = useState(2.4)
  const [dealValue, setDealValue] = useState(1200)

  // Architectural levers
  const [edgeCache, setEdgeCache] = useState(true)
  const [streamQueue, setStreamQueue] = useState(true)
  const [intentRouting, setIntentRouting] = useState(true)
  const [viralSpike, setViralSpike] = useState(false)

  const cvRef = useRef<HTMLCanvasElement>(null)

  const model = useMemo(() => {
    const effectiveVisitors = visitors * (viralSpike ? 6 : 1)

    // Latency computation (ms)
    let p99 = viralSpike ? 1340 : 390
    if (edgeCache) p99 = viralSpike ? Math.round(p99 * 0.28) : 34
    if (streamQueue && viralSpike) p99 = Math.max(28, Math.round(p99 * 0.32))

    // Packet/checkout drop rate during overload
    let dropRate = 0
    if (viralSpike) {
      dropRate = 0.36
      if (edgeCache) dropRate -= 0.12
      if (streamQueue) dropRate -= 0.24
      dropRate = Math.max(0, dropRate)
    } else if (!edgeCache && visitors > 400_000) {
      dropRate = 0.06
    }

    // Conversion multiplier from sub-second UX + predictive lead routing
    const speedFactor = p99 <= 60 ? 1.18 : p99 <= 220 ? 1.04 : p99 <= 600 ? 0.88 : 0.66
    const routingFactor = intentRouting ? 1.22 : 1.0
    const effectiveCvr = (baseCvr / 100) * speedFactor * routingFactor

    const survivingVisitors = effectiveVisitors * (1 - dropRate)
    const deals = survivingVisitors * effectiveCvr
    const monthlyRev = deals * dealValue

    // Baseline comparison (no architectural upgrades under current traffic)
    const rawP99 = viralSpike ? 1340 : 390
    const rawDrop = viralSpike ? 0.36 : visitors > 400_000 ? 0.06 : 0
    const rawSpeedFactor = rawP99 <= 60 ? 1.18 : rawP99 <= 220 ? 1.04 : rawP99 <= 600 ? 0.88 : 0.66
    const baselineRev = effectiveVisitors * (1 - rawDrop) * (baseCvr / 100) * rawSpeedFactor * dealValue

    const protectedDelta = Math.max(0, monthlyRev - baselineRev)

    return {
      effectiveVisitors,
      p99,
      dropRate,
      effectiveCvr: effectiveCvr * 100,
      deals,
      monthlyRev,
      protectedDelta,
    }
  }, [visitors, baseCvr, dealValue, edgeCache, streamQueue, intentRouting, viralSpike])

  const liveModel = useRef(model)
  liveModel.current = model

  useEffect(() => {
    const cv = cvRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    let visible = true
    let w = 1
    let h = 1
    let dpr = 1

    const fit = () => {
      const r = cv.getBoundingClientRect()
      w = Math.max(1, r.width)
      h = Math.max(1, r.height)
      dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '100px' })
    io.observe(cv)

    const particles: Particle[] = Array.from({ length: 72 }, (_, i) => ({
      t: i / 72,
      lane: (i % 7) / 6 - 0.5,
      speed: 0.24 + (i % 5) * 0.035,
      dropped: false,
      dropX: 0,
      dropY: 0,
      vy: 0,
    }))

    let raf = 0
    let last = performance.now()

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const m = liveModel.current

      const styles = getComputedStyle(document.documentElement)
      const accent = styles.getPropertyValue('--accent').trim() || '#e5c07b'
      const ink = styles.getPropertyValue('--ink').trim() || '#f4f3ef'
      const inkMuted = styles.getPropertyValue('--ink-3').trim() || '#5f6470'
      const line = styles.getPropertyValue('--border-strong').trim() || 'rgba(255,255,255,0.14)'

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      const cy = h * 0.52
      const stages = [w * 0.08, w * 0.36, w * 0.66, w * 0.92]
      const stageLabels = ['ACQUISITION', 'EDGE & STREAM', 'QUALIFICATION', 'REVENUE']

      // Envelope width narrows cleanly like a laminar nozzle
      const spreadAt = (nx: number) => {
        const startSpread = h * 0.32
        const endSpread = h * (0.09 + Math.min(0.14, m.effectiveCvr * 0.02))
        const ease = nx * nx * (3 - 2 * nx)
        return startSpread + (endSpread - startSpread) * ease
      }

      // Draw laminar guide ribbons
      for (let l = -3; l <= 3; l++) {
        const normLane = l / 3
        ctx.beginPath()
        for (let step = 0; step <= 40; step++) {
          const nx = step / 40
          const x = w * 0.05 + nx * (w * 0.9)
          const y = cy + normLane * spreadAt(nx)
          if (step === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = l === 0 ? accent : line
        ctx.globalAlpha = l === 0 ? 0.35 : 0.45
        ctx.lineWidth = l === 0 ? 1.4 : 1
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // Draw stage gates
      ctx.font = '500 10px "Geist Mono Variable", monospace'
      ctx.textAlign = 'center'
      stages.forEach((sx, idx) => {
        ctx.strokeStyle = line
        ctx.setLineDash([3, 4])
        ctx.beginPath()
        ctx.moveTo(sx, 28)
        ctx.lineTo(sx, h - 18)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = idx === 3 ? accent : inkMuted
        ctx.fillText(stageLabels[idx], sx, 18)
      })

      // Update & draw flowing particles
      const flowSpeed = viralSpike ? 1.55 : 1.0
      for (const p of particles) {
        if (p.dropped) {
          p.vy += 220 * dt
          p.dropY += p.vy * dt
          p.dropX += 28 * dt
          if (p.dropY > h + 12) {
            p.dropped = false
            p.t = 0
          } else {
            ctx.fillStyle = '#e5534b'
            ctx.globalAlpha = Math.max(0, 1 - (p.dropY - cy) / (h * 0.48))
            ctx.beginPath()
            ctx.arc(p.dropX, p.dropY, 2.2, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = 1
          }
          continue
        }

        const prevT = p.t
        p.t += p.speed * flowSpeed * dt
        // Check overload drop at stage 2 (Edge & Stream)
        if (prevT < 0.36 && p.t >= 0.36 && Math.random() < m.dropRate) {
          p.dropped = true
          p.dropX = w * 0.05 + p.t * (w * 0.9)
          p.dropY = cy + p.lane * 2 * spreadAt(p.t)
          p.vy = 20 + Math.random() * 40
          continue
        }

        if (p.t >= 1) p.t -= 1

        const x = w * 0.05 + p.t * (w * 0.9)
        const y = cy + p.lane * 2 * spreadAt(p.t)
        const isRevenue = p.t > 0.66

        ctx.fillStyle = isRevenue ? accent : ink
        ctx.globalAlpha = isRevenue ? 0.95 : 0.48
        ctx.beginPath()
        ctx.arc(x, y, isRevenue ? 2.8 : 1.9, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.restore()
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [finish, viralSpike])

  const toggleArch = (setter: (fn: (v: boolean) => boolean) => void) => {
    setter((v) => !v)
    acoustic.tap(1.06)
    recordInteraction()
  }

  return (
    <section id="simulator" className="section" data-section="simulator">
      <div className="container">
        <div className="section-header reveal">
          <div>
            <p className="eyebrow">01 · The Twin Engine</p>
            <h2 className="section-title">
              Where architecture meets <em>unit economics.</em>
            </h2>
          </div>
          <p className="section-aside">
            Slow infrastructure bleeds paid traffic; weak positioning starves great engineering. Pull both sets of levers — or
            trigger a 6× viral launch — to see how unified systems engineering compounds revenue.
          </p>
        </div>

        <div className="twin-card reveal">
          <div className="twin-card__top">
            <div className="twin-switches">
              <button
                type="button"
                id="toggle-edge-cache"
                className={`switch-chip ${edgeCache ? 'is-on' : ''}`}
                onClick={() => toggleArch(setEdgeCache)}
                aria-pressed={edgeCache}
              >
                <span className="switch-chip__dot" />
                Edge Cache &amp; Sub-40ms UI
              </button>
              <button
                type="button"
                id="toggle-stream-queue"
                className={`switch-chip ${streamQueue ? 'is-on' : ''}`}
                onClick={() => toggleArch(setStreamQueue)}
                aria-pressed={streamQueue}
              >
                <span className="switch-chip__dot" />
                Kafka Stream Backpressure
              </button>
              <button
                type="button"
                id="toggle-intent-routing"
                className={`switch-chip ${intentRouting ? 'is-on' : ''}`}
                onClick={() => toggleArch(setIntentRouting)}
                aria-pressed={intentRouting}
              >
                <span className="switch-chip__dot" />
                Behavioral Lead Routing
              </button>
            </div>

            <button
              type="button"
              id="toggle-viral-spike"
              className={`spike-btn ${viralSpike ? 'is-active' : ''}`}
              onClick={() => {
                setViralSpike((v) => !v)
                acoustic.tap(viralSpike ? 0.92 : 1.25)
                recordInteraction()
              }}
              aria-pressed={viralSpike}
            >
              <span>{viralSpike ? '6× Launch Spike Active' : 'Simulate 6× Viral Launch'}</span>
            </button>
          </div>

          <div className="twin-canvas-wrap">
            <canvas
              ref={cvRef}
              className="twin-canvas"
              aria-label="Live laminar stream visualizing visitor flow through architecture and conversion stages into revenue"
            />
          </div>

          <div className="twin-controls">
            <label className="slider-control" htmlFor="sim-visitors">
              <div className="slider-control__head">
                <span>Monthly Traffic</span>
                <strong>{Math.round(model.effectiveVisitors).toLocaleString('en-US')} visits</strong>
              </div>
              <input
                id="sim-visitors"
                type="range"
                min={25000}
                max={500000}
                step={25000}
                value={visitors}
                onChange={(e) => {
                  setVisitors(Number(e.target.value))
                  recordInteraction()
                }}
              />
            </label>

            <label className="slider-control" htmlFor="sim-cvr">
              <div className="slider-control__head">
                <span>Base Funnel Conversion</span>
                <strong>{baseCvr.toFixed(1)}% → {model.effectiveCvr.toFixed(2)}%</strong>
              </div>
              <input
                id="sim-cvr"
                type="range"
                min={1.0}
                max={5.5}
                step={0.2}
                value={baseCvr}
                onChange={(e) => {
                  setBaseCvr(Number(e.target.value))
                  recordInteraction()
                }}
              />
            </label>

            <label className="slider-control" htmlFor="sim-ltv">
              <div className="slider-control__head">
                <span>Contract / LTV Value</span>
                <strong>${dealValue.toLocaleString('en-US')}</strong>
              </div>
              <input
                id="sim-ltv"
                type="range"
                min={250}
                max={5000}
                step={250}
                value={dealValue}
                onChange={(e) => {
                  setDealValue(Number(e.target.value))
                  recordInteraction()
                }}
              />
            </label>
          </div>

          <div className="twin-ledger">
            <div className="ledger-cell">
              <span className="ledger-cell__label">Captured Monthly Revenue</span>
              <strong className="ledger-cell__value is-accent">{fmtMoney(model.monthlyRev)}</strong>
              <span className="ledger-cell__sub">{Math.round(model.deals).toLocaleString('en-US')} closed customers / mo</span>
            </div>
            <div className="ledger-cell">
              <span className="ledger-cell__label">Engineering Lift &amp; Saved Revenue</span>
              <strong className="ledger-cell__value is-good">+{fmtMoney(model.protectedDelta)}/mo</strong>
              <span className="ledger-cell__sub">vs un-tuned stack under identical traffic</span>
            </div>
            <div className="ledger-cell">
              <span className="ledger-cell__label">Tail Response (p99)</span>
              <strong className={`ledger-cell__value ${model.p99 <= 80 ? 'is-good' : model.p99 <= 400 ? '' : 'is-bad'}`}>
                {model.p99} ms
              </strong>
              <span className="ledger-cell__sub">
                {model.dropRate > 0 ? `${Math.round(model.dropRate * 100)}% requests dropped` : 'Zero dropped checkouts'}
              </span>
            </div>
            <div className="ledger-cell">
              <span className="ledger-cell__label">Annualized Run-Rate</span>
              <strong className="ledger-cell__value">{fmtMoney(model.monthlyRev * 12)}</strong>
              <span className="ledger-cell__sub">compounded across 12 months</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
