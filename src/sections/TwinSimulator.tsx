import { useEffect, useMemo, useRef, useState } from 'react'
import { appStore, recordInteraction, sayWhisper, scrollToSection, useStore } from '../core/state'
import { acoustic } from '../core/sound'
import { SalesPin } from '../components/SalesPin'

interface Particle {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  lane: number
  kind: 'traffic' | 'qualified' | 'dropped'
  alpha: number
}

function fmtCompactMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `$${Math.round(n / 1_000).toLocaleString('en-US')}k`
  return `$${Math.round(n)}`
}

export function TwinSimulator() {
  const finish = useStore(appStore, (s) => s.finish)

  const [visitors, setVisitors] = useState(120_000)
  const [baseConv, setBaseConv] = useState(2.4)
  const [ltv, setLtv] = useState(1_200)

  const [edgeCache, setEdgeCache] = useState(true)
  const [streamBackpressure, setStreamBackpressure] = useState(true)
  const [intentRouting, setIntentRouting] = useState(true)
  const [viralSpike, setViralSpike] = useState(false)
  const [preset, setPreset] = useState<'saas' | 'viral' | 'legacy' | 'enterprise'>('saas')

  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const applyPreset = (id: 'saas' | 'viral' | 'legacy' | 'enterprise') => {
    setPreset(id)
    acoustic.confirm()
    recordInteraction()
    if (id === 'saas') {
      setVisitors(120_000)
      setBaseConv(2.4)
      setLtv(1_200)
      setEdgeCache(true)
      setStreamBackpressure(true)
      setIntentRouting(true)
      setViralSpike(false)
      sayWhisper('PRESET · SAAS', 'Tuned Series-A stack: 34ms p99, zero dropped packets, compounding revenue.')
    } else if (id === 'viral') {
      setVisitors(140_000)
      setBaseConv(2.6)
      setLtv(950)
      setEdgeCache(true)
      setStreamBackpressure(true)
      setIntentRouting(true)
      setViralSpike(true)
      sayWhisper('VIRAL SURGE', '840,000 visits hitting the gate at once. Try turning Edge Cache OFF if you enjoy horror movies.')
    } else if (id === 'legacy') {
      setVisitors(110_000)
      setBaseConv(2.1)
      setLtv(1_400)
      setEdgeCache(false)
      setStreamBackpressure(false)
      setIntentRouting(false)
      setViralSpike(false)
      sayWhisper('LEGACY STACK', 'Oof. Watch those red particles draining straight into your competitor’s Stripe account.')
    } else {
      setVisitors(45_000)
      setBaseConv(1.9)
      setLtv(4_800)
      setEdgeCache(true)
      setStreamBackpressure(true)
      setIntentRouting(true)
      setViralSpike(false)
      sayWhisper('HIGH-TICKET B2B', 'At $4,800 LTV, even a +0.5% conversion lift prints six figures per quarter.')
    }
  }

  const metrics = useMemo(() => {
    const effectiveTraffic = viralSpike ? visitors * 6 : visitors
    const rawLatency = 390 + (viralSpike ? 430 : 0)
    const p99 = Math.max(
      24,
      Math.round(rawLatency * (edgeCache ? 0.24 : 1) * (streamBackpressure ? 0.56 : 1)),
    )

    const dropRate =
      viralSpike && !streamBackpressure
        ? edgeCache
          ? 0.22
          : 0.44
        : !edgeCache && p99 > 340
          ? 0.14
          : 0.004

    const latencyBoost = p99 <= 55 ? 1.18 : p99 <= 130 ? 1.07 : p99 <= 280 ? 0.94 : 0.74
    const routingBoost = intentRouting ? 1.22 : 1.0
    const effectiveConv = baseConv * latencyBoost * routingBoost

    const survivingVisitors = effectiveTraffic * (1 - dropRate)
    const customers = Math.round(survivingVisitors * (effectiveConv / 100))
    const monthlyRev = customers * ltv

    const naiveDrop = viralSpike ? 0.44 : 0.14
    const naiveConv = baseConv * (viralSpike ? 0.72 : 0.76)
    const naiveRev = effectiveTraffic * (1 - naiveDrop) * (naiveConv / 100) * ltv

    const potentialZeroLossRev = effectiveTraffic * (Math.max(effectiveConv, baseConv * 1.18 * 1.22) / 100) * ltv
    const leakedMonthly = Math.max(0, potentialZeroLossRev - monthlyRev)
    const lift = Math.max(0, monthlyRev - naiveRev)

    let roast = 'Laminar equilibrium: sub-50ms edge delivery + behavioral routing is capturing maximum cohort LTV.'
    if (viralSpike && (!edgeCache || !streamBackpressure)) {
      roast = `Going 6× viral without ${!edgeCache ? 'Edge Caching' : 'Kafka Backpressure'}? Bold strategy — you’re paying AWS to serve timeouts to ${Math.round(dropRate * 100)}% of your buyers.`
    } else if (!edgeCache && !intentRouting) {
      roast = `At ${p99}ms p99 with unsegmented leads, 1 in 4 impatient buyers closes the tab before your hero font finishes loading.`
    } else if (!intentRouting) {
      roast = 'Fast infra, blind funnel: your reps are spending equal energy on $0 window-shoppers and ready-to-sign VPs.'
    }

    return {
      effectiveTraffic,
      p99,
      dropRate,
      effectiveConv,
      customers,
      monthlyRev,
      annualArr: monthlyRev * 12,
      lift,
      leakedMonthly,
      roast,
    }
  }, [visitors, baseConv, ltv, edgeCache, streamBackpressure, intentRouting, viralSpike])

  const simRef = useRef({ metrics, finish, edgeCache, streamBackpressure, intentRouting, viralSpike, visible: true })
  simRef.current = { ...simRef.current, metrics, finish, edgeCache, streamBackpressure, intentRouting, viralSpike }

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        simRef.current.visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const particles: Particle[] = []
    let raf = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const spawn = (_w: number, h: number) => {
      const lane = Math.floor(Math.random() * 5)
      const laneY = h * (0.2 + lane * 0.135)
      const y = laneY + (Math.random() - 0.5) * 8
      particles.push({
        x: 16,
        y,
        px: 16,
        py: y,
        vx: 2.3 + Math.random() * 1.4,
        vy: 0,
        lane,
        kind: 'traffic',
        alpha: 0.55 + Math.random() * 0.4,
      })
    }

    const draw = (now: number) => {
      if (simRef.current.visible) {
        const rect = canvas.getBoundingClientRect()
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const w = Math.max(300, rect.width)
        const h = Math.max(220, rect.height)
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr)
          canvas.height = Math.floor(h * dpr)
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)

        const { finish: fin, metrics: m, viralSpike: spike } = simRef.current
        const isLight = fin === 'titanium'
        const accent = fin === 'neon' ? '#c8ff2e' : fin === 'titanium' ? '#d94426' : '#e5c07b'
        const inkDim = isLight ? 'rgba(18, 19, 22, 0.14)' : 'rgba(244, 242, 237, 0.11)'
        const labelCol = isLight ? 'rgba(18, 19, 22, 0.52)' : 'rgba(244, 242, 237, 0.44)'
        const badCol = isLight ? '#c81e1e' : '#ef5350'

        // 3D Isometric Perspective Conduit Rings at 4 architectural gates
        const gates = [
          { x: w * 0.1, label: '01 · TRAFFIC INGRESS' },
          { x: w * 0.37, label: '02 · EDGE & KAFKA' },
          { x: w * 0.64, label: '03 · ML INTENT ROUTER' },
          { x: w * 0.89, label: '04 · STRIPE CAPTURE' },
        ]

        // Laminar guide rails tapering into revenue focal gate
        for (let i = 0; i < 5; i++) {
          const y0 = h * (0.2 + i * 0.135)
          const y1 = h * (0.31 + i * 0.08)
          ctx.beginPath()
          ctx.moveTo(20, y0)
          ctx.bezierCurveTo(w * 0.42, y0, w * 0.62, y1, w - 24, y1)
          ctx.strokeStyle = i === 2 ? accent : inkDim
          ctx.globalAlpha = i === 2 ? 0.34 : 0.75
          ctx.lineWidth = 1
          ctx.stroke()
          ctx.globalAlpha = 1
        }

        // Elliptical 3D architectural bulkhead rings at each gate
        gates.forEach((g, idx) => {
          const pulse = 1 + 0.03 * Math.sin(now * 0.003 + idx)
          ctx.save()
          ctx.beginPath()
          ctx.ellipse(g.x, h * 0.47, 13 * pulse, h * 0.33, 0, 0, Math.PI * 2)
          ctx.strokeStyle = idx === 3 ? accent : inkDim
          ctx.globalAlpha = idx === 3 ? 0.5 : 0.9
          ctx.lineWidth = idx === 3 ? 1.4 : 1
          ctx.stroke()
          ctx.restore()

          ctx.font = '500 10px "Geist Mono Variable", monospace'
          ctx.fillStyle = idx === 3 ? accent : labelCol
          ctx.fillText(g.label, Math.max(12, Math.min(w - 135, g.x - 46)), 20)
        })

        // Competitor Leak Drain indicator at bottom center-right when leaks exist
        const leakActive = m.dropRate > 0.02 || m.leakedMonthly > 80_000
        if (leakActive) {
          ctx.save()
          ctx.font = '600 10px "Geist Mono Variable", monospace'
          ctx.fillStyle = badCol
          ctx.globalAlpha = 0.88
          ctx.fillText(
            `▼ LEAKED TO COMPETITORS & CHURN: -${fmtCompactMoney(m.leakedMonthly)}/mo`,
            w * 0.34,
            h - 10,
          )
          ctx.restore()
        }

        const spawnCount = reduced ? 0 : spike ? 4 : 2
        for (let i = 0; i < spawnCount; i++) {
          if (particles.length < 210 && Math.random() < (spike ? 0.94 : 0.62)) spawn(w, h)
        }

        const speedScale = m.p99 < 80 ? 1.3 : m.p99 < 220 ? 0.96 : 0.62

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]
          p.px = p.x
          p.py = p.y
          p.x += p.vx * speedScale
          p.y += p.vy

          if (p.kind === 'traffic' && Math.abs(p.x - w * 0.37) < 8) {
            if (Math.random() < m.dropRate) {
              p.kind = 'dropped'
              p.vy = 1.4 + Math.random() * 1.6
              p.vx *= 0.35
            }
          }

          if (p.kind === 'traffic' && Math.abs(p.x - w * 0.64) < 8) {
            const promoteProb = Math.min(0.84, (m.effectiveConv / 5.2) * 0.86)
            if (Math.random() < promoteProb) {
              p.kind = 'qualified'
            }
          }

          if (p.kind !== 'dropped') {
            const targetY = h * (0.31 + p.lane * 0.08)
            p.y += (targetY - p.y) * 0.025
          } else {
            p.vy += 0.06 // gravity into competitor drain
            p.alpha -= 0.015
          }

          if (p.x > w - 18 || p.y > h - 6 || p.alpha <= 0.03) {
            particles.splice(i, 1)
            continue
          }

          const col = p.kind === 'qualified' ? accent : p.kind === 'dropped' ? badCol : isLight ? '#2a2d35' : '#cfd5df'
          // Velocity light streak
          ctx.beginPath()
          ctx.moveTo(p.px, p.py)
          ctx.lineTo(p.x, p.y)
          ctx.strokeStyle = col
          ctx.globalAlpha = p.alpha * (p.kind === 'qualified' ? 0.85 : 0.45)
          ctx.lineWidth = p.kind === 'qualified' ? 2.4 : 1.4
          ctx.stroke()

          ctx.beginPath()
          ctx.arc(p.x, p.y, p.kind === 'qualified' ? 2.8 : p.kind === 'dropped' ? 2.3 : 1.7, 0, Math.PI * 2)
          ctx.fillStyle = col
          ctx.globalAlpha = p.kind === 'qualified' ? 0.98 : p.alpha * 0.72
          ctx.fill()
        }
        ctx.globalAlpha = 1
      }
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  const toggle = (setter: (fn: (v: boolean) => boolean) => void, label: string) => {
    setter((v) => {
      const next = !v
      sayWhisper('TWIN ENGINE', `${label}: ${next ? 'ENGAGED' : 'BYPASSED'} — watch p99 latency and monthly ARR react immediately.`)
      return next
    })
    acoustic.tap(1.06)
    recordInteraction()
  }

  return (
    <section id="simulator" className="section" data-section="simulator">
      <div className="container">
        <div className="section-header reveal">
          <div>
            <p className="eyebrow">01 · The Revenue × Architecture Twin Engine</p>
            <h2 className="section-title">
              Every 100ms of lag is a <em>silent tax on Stripe.</em>
            </h2>
          </div>
          <p className="section-aside">
            Great funnels die on slow backends; great backends starve behind weak positioning. Load a preset or pull
            your own numbers below to watch infrastructure and unit economics compound together.
          </p>
        </div>

        <SalesPin sectionKey="simulator" />

        <div ref={stageRef} className="twin-card reveal">
          <div className="twin-presets">
            <span className="twin-presets__label">SCENARIOS:</span>
            <div className="seg-pill seg-pill--wrap" role="group" aria-label="Simulation scenario presets">
              {(
                [
                  ['saas', 'Series-A SaaS'],
                  ['viral', '6× HackerNews Surge'],
                  ['legacy', 'Un-tuned Agency Stack'],
                  ['enterprise', 'High-Ticket B2B ($4.8k LTV)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  id={`preset-${id}`}
                  className={preset === id ? 'is-active' : ''}
                  onClick={() => applyPreset(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="twin-toolbar">
            <div className="twin-switches" role="group" aria-label="Architectural safeguards">
              <button
                type="button"
                id="toggle-edge-cache"
                className={`switch-chip ${edgeCache ? 'is-on' : ''}`}
                onClick={() => toggle(setEdgeCache, 'Edge Cache & Sub-40ms UI')}
                aria-pressed={edgeCache}
              >
                <span className="switch-chip__dot" />
                Edge Cache &amp; Sub-40ms UI
              </button>

              <button
                type="button"
                id="toggle-backpressure"
                className={`switch-chip ${streamBackpressure ? 'is-on' : ''}`}
                onClick={() => toggle(setStreamBackpressure, 'Kafka Stream Backpressure')}
                aria-pressed={streamBackpressure}
              >
                <span className="switch-chip__dot" />
                Kafka Stream Backpressure
              </button>

              <button
                type="button"
                id="toggle-intent-routing"
                className={`switch-chip ${intentRouting ? 'is-on' : ''}`}
                onClick={() => toggle(setIntentRouting, 'ML Behavioral Lead Routing')}
                aria-pressed={intentRouting}
              >
                <span className="switch-chip__dot" />
                ML Behavioral Lead Routing
              </button>
            </div>

            <button
              type="button"
              id="toggle-viral-spike"
              className={`spike-btn ${viralSpike ? 'is-active' : ''}`}
              onClick={() => toggle(setViralSpike, '6× Viral Launch Surge')}
              aria-pressed={viralSpike}
            >
              <span>{viralSpike ? '⚡ 6× Launch Spike Active' : 'Simulate 6× Viral Launch'}</span>
            </button>
          </div>

          <div className="twin-canvas-wrap">
            <canvas ref={canvasRef} className="twin-canvas" aria-label="Live laminar revenue and traffic flow simulation" />
          </div>

          {/* Witty Live Architect Diagnosis */}
          <div className={`twin-roast ${metrics.dropRate > 0.05 ? 'is-warning' : ''}`}>
            <span className="twin-roast__tag">{metrics.dropRate > 0.05 ? '⚠ ARCHITECT DIAGNOSIS' : '✦ SYSTEM VERDICT'}</span>
            <p>{metrics.roast}</p>
          </div>

          <div className="twin-controls">
            <label className="slider-field" htmlFor="slider-visitors">
              <span className="slider-field__head">
                <span>Monthly Traffic</span>
                <strong>{metrics.effectiveTraffic.toLocaleString('en-US')} visits</strong>
              </span>
              <input
                id="slider-visitors"
                type="range"
                min={10_000}
                max={500_000}
                step={10_000}
                value={visitors}
                onChange={(e) => {
                  setVisitors(Number(e.target.value))
                  recordInteraction()
                }}
              />
            </label>

            <label className="slider-field" htmlFor="slider-conv">
              <span className="slider-field__head">
                <span>Funnel Conversion (Base → Tuned)</span>
                <strong>
                  {baseConv.toFixed(1)}% → {metrics.effectiveConv.toFixed(2)}%
                </strong>
              </span>
              <input
                id="slider-conv"
                type="range"
                min={0.6}
                max={6.0}
                step={0.1}
                value={baseConv}
                onChange={(e) => {
                  setBaseConv(Number(e.target.value))
                  recordInteraction()
                }}
              />
            </label>

            <label className="slider-field" htmlFor="slider-ltv">
              <span className="slider-field__head">
                <span>Customer Contract / LTV</span>
                <strong>${ltv.toLocaleString('en-US')}</strong>
              </span>
              <input
                id="slider-ltv"
                type="range"
                min={200}
                max={8_000}
                step={100}
                value={ltv}
                onChange={(e) => {
                  setLtv(Number(e.target.value))
                  recordInteraction()
                }}
              />
            </label>
          </div>

          <div className="twin-ledger">
            <div className="ledger-cell">
              <span className="ledger-cell__label">Captured Monthly Revenue</span>
              <strong className="ledger-cell__value is-accent">{fmtCompactMoney(metrics.monthlyRev)}</strong>
              <span className="ledger-cell__note">{metrics.customers.toLocaleString('en-US')} closed customers / mo</span>
            </div>

            <div className="ledger-cell">
              <span className="ledger-cell__label">Engineering Lift vs. Naive Stack</span>
              <strong className="ledger-cell__value is-positive">+{fmtCompactMoney(metrics.lift)}/mo</strong>
              <span className="ledger-cell__note">
                {metrics.leakedMonthly > 1000
                  ? `${fmtCompactMoney(metrics.leakedMonthly)}/mo still recoverable`
                  : 'Maximum theoretical capture'}
              </span>
            </div>

            <div className="ledger-cell">
              <span className="ledger-cell__label">Tail Response (p99)</span>
              <strong className={`ledger-cell__value ${metrics.p99 > 240 ? 'is-danger' : ''}`}>{metrics.p99} ms</strong>
              <span className="ledger-cell__note">
                {metrics.dropRate > 0.01 ? `${Math.round(metrics.dropRate * 100)}% requests dropped` : 'Zero dropped checkouts'}
              </span>
            </div>

            <div className="ledger-cell">
              <span className="ledger-cell__label">Annualized Run-Rate</span>
              <strong className="ledger-cell__value">{fmtCompactMoney(metrics.annualArr)}</strong>
              <span className="ledger-cell__note">
                <button
                  type="button"
                  className="inline-jump-btn"
                  onClick={() => {
                    acoustic.confirm()
                    scrollToSection('commissions')
                  }}
                >
                  Plug this leak for $490 →
                </button>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
