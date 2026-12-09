import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { COPY_SURGERY_CASES } from '../data/portfolio'
import { appStore, notify, recordInteraction, recordLab, sayWhisper, useStore, type LabId } from '../core/state'
import { acoustic } from '../core/sound'
import { SalesPin } from '../components/SalesPin'

const SUITE_TABS: { id: LabId; num: string; title: string; domain: string }[] = [
  { id: 'stream', num: '01', title: 'Kafka & 1KB HyperLogLog', domain: 'Streaming · Sketches' },
  { id: 'cluster', num: '02', title: 'Friday-5PM Chaos Mesh', domain: 'Failover · p99 Scope' },
  { id: 'neural', num: '03', title: 'Live Synapse & Intent Net', domain: 'Real MLP · Adam' },
  { id: 'bayesian', num: '04', title: 'Copy Surgery & Bayesian CRO', domain: 'Persuasion · Math' },
]

const SUITE_META: Record<
  LabId,
  {
    headline: string
    problem: string
    architecture: string[]
    outcome: string
  }
> = {
  stream: {
    headline: 'Streaming telemetry that never invents phantom revenue when workers crash.',
    problem:
      'Naive analytics pipelines either choke on one viral enterprise tenant or silently double-count Stripe events every time a Kubernetes pod restarts mid-batch.',
    architecture: [
      '6-partition append log with hot-key skew simulation & consumer offset watermarks',
      'Live 1,024-register HyperLogLog (1 KB RAM) with 64-register bit-depth heatmap vs. exact Set',
      'Kill a live worker in At-Least-Once vs. Exactly-Once mode to watch duplicate revenue drift',
    ],
    outcome: 'Real-time boardroom numbers your CFO can reconcile to the cent.',
  },
  cluster: {
    headline: 'Infrastructure engineered for Friday 16:59 deploys, not calm Tuesdays.',
    problem:
      'Fragile architectures look fine at 40 rps. Then a launch tweet takes off, a node OOMs, cache stampedes hit Postgres, and checkout p99 explodes past 1,500ms.',
    architecture: [
      'Interactive M/M/1 service topology with curved fiber-optic packet routing & live p99 oscilloscope',
      'Click any API replica directly on the canvas to assassinate it — or smash "Friday 16:59 Deploy"',
      'Redis L1 stampede shield + auto-healing supervisor keeps checkout p99 flat under chaos',
    ],
    outcome: '99.98%+ availability that turns viral traffic spikes into record payouts.',
  },
  neural: {
    headline: 'Non-linear buyer propensity trained live from behavioral telemetry.',
    problem:
      'Crude "visited pricing page > 2 times" lead rules waste sales reps on curious students while missing quiet enterprise VPs ready to sign.',
    architecture: [
      'Pure-TypeScript [2 → 7 → 7 → 1] neural network trained live at 60fps via analytical Adam backprop',
      'Dual display: real-time learned synapse weight graph alongside continuous probability contour field',
      'Click anywhere on the plane to inject High-Intent VPs or Free-Tier Tire-Kickers and bend the boundary',
    ],
    outcome: 'Sales focuses exclusively on the 9% of accounts statistically primed to close.',
  },
  bayesian: {
    headline: 'Surgical conversion copywriting backed by exact Bayesian posteriors.',
    problem:
      'Vague corporate buzzwords ("seamless AI synergy") leak 45% of paid traffic in 3 seconds — and frequentist p-values leave founders guessing when to ship.',
    architecture: [
      'Interactive Before/After Copy Surgery across B2B Infra, Fintech, and Applied AI archetypes',
      'Exact Beta-Binomial posterior density integration computing P(Variant B Wins) in real time',
      'Live Headline Scalpel scoring specificity, quantified proof, and corporate-fluff penalties',
    ],
    outcome: 'Sharper positioning and faster, mathematically justified conversion wins.',
  },
}

/* ═══════════════════════════════════════════════════════════════════════════
 * SUITE 01 — STREAM & 1KB HYPERLOGLOG REGISTER MATRIX
 * ═══════════════════════════════════════════════════════════════════════════ */
function fmix32(h: number): number {
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

function StreamSuite() {
  const finish = useStore(appStore, (s) => s.finish)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const [exactlyOnce, setExactlyOnce] = useState(true)
  const [hotKey, setHotKey] = useState(false)
  const [stats, setStats] = useState({ rate: 48200, exactUsers: 0, hllUsers: 0, driftUsd: 0, aliveWorkers: 3 })

  const sim = useRef({
    exactlyOnce: true,
    hotKey: false,
    lags: [12, 18, 15, 14, 16, 11],
    uncommittedUsd: [420, 510, 390, 460, 380, 410],
    workers: [
      { id: 1, alive: true, recoverIn: 0 },
      { id: 2, alive: true, recoverIn: 0 },
      { id: 3, alive: true, recoverIn: 0 },
    ],
    hll: new Uint8Array(1024),
    exact: new Set<number>(),
    driftUsd: 0,
    pulses: [] as { p: number; x: number; v: number }[],
  })
  sim.current.exactlyOnce = exactlyOnce
  sim.current.hotKey = hotKey

  const crashWorker = () => {
    const s = sim.current
    const target = s.workers.find((w) => w.alive)
    if (!target) return
    target.alive = false
    target.recoverIn = 4.2
    acoustic.thud()
    recordInteraction()
    appStore.set((st) => ({ chaosTriggered: st.chaosTriggered + 1 }))
    if (!s.exactlyOnce) {
      const replay = Math.round(s.uncommittedUsd.reduce((a, b) => a + b, 0) * 0.55)
      s.driftUsd += replay
      notify(`Worker crashed (At-Least-Once) → +$${replay.toLocaleString()} phantom duplicate revenue`)
      sayWhisper(
        'PHANTOM REVENUE',
        `Worker died without transactional offsets. Your dashboard just hallucinated +$${replay.toLocaleString()} you can’t spend.`,
      )
    } else {
      notify('Worker crashed (Exactly-Once) → uncommitted batch rolled back ($0 drift)')
      sayWhisper('EXACTLY-ONCE', 'Worker assassinated mid-batch. Atomic offset rollback kept revenue drift at $0.00.')
    }
  }

  useEffect(() => {
    const cv = cvRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    let w = 1,
      h = 1,
      dpr = 1,
      visible = true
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
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)

    let raf = 0
    let last = performance.now()
    let uiAcc = 0

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = sim.current

      for (const wk of s.workers) {
        if (!wk.alive) {
          wk.recoverIn -= dt
          if (wk.recoverIn <= 0) wk.alive = true
        }
      }
      const aliveCount = s.workers.filter((wk) => wk.alive).length

      for (let i = 0; i < 45; i++) {
        const uid = (Math.random() * 65000) | 0
        s.exact.add(uid)
        const hash = fmix32(uid ^ 0x9e3779b9)
        const idx = hash >>> 22
        const rank = Math.min(23, Math.clz32((hash << 10) >>> 0) + 1)
        if (rank > s.hll[idx]) s.hll[idx] = rank
      }

      for (let p = 0; p < 6; p++) {
        const inflow = s.hotKey && p === 2 ? 175 : 42 + (p % 3) * 7
        const drain = aliveCount * (s.exactlyOnce ? 24 : 28)
        const cap = p === 2 && s.hotKey ? drain * 0.62 : drain
        s.lags[p] = Math.max(6, Math.min(420, s.lags[p] + (inflow - cap) * dt * 2.2))
        s.uncommittedUsd[p] = 280 + s.lags[p] * 4.5
      }

      if (s.pulses.length < 78 && Math.random() < 0.78) {
        const p = s.hotKey && Math.random() < 0.58 ? 2 : (Math.random() * 6) | 0
        s.pulses.push({ p, x: 0, v: 0.44 + Math.random() * 0.26 })
      }

      uiAcc += dt
      if (uiAcc > 0.25) {
        uiAcc = 0
        let sum = 0,
          zeros = 0
        for (let j = 0; j < 1024; j++) {
          sum += Math.pow(2, -s.hll[j])
          if (s.hll[j] === 0) zeros++
        }
        let est = (0.7213 / (1 + 1.079 / 1024)) * 1024 * 1024 * (1 / sum)
        if (est <= 2560 && zeros > 0) est = 1024 * Math.log(1024 / zeros)
        setStats({
          rate: Math.round((s.exactlyOnce ? 46500 : 54200) * (s.hotKey ? 1.35 : 1)),
          exactUsers: s.exact.size,
          hllUsers: Math.round(est),
          driftUsd: s.driftUsd,
          aliveWorkers: aliveCount,
        })
      }

      const styles = getComputedStyle(document.documentElement)
      const accent = styles.getPropertyValue('--accent').trim() || '#e5c07b'
      const ink = styles.getPropertyValue('--ink').trim() || '#f4f3ef'
      const muted = styles.getPropertyValue('--ink-3').trim() || '#5f6470'
      const line = styles.getPropertyValue('--border-strong').trim() || 'rgba(255,255,255,0.14)'
      const surface = styles.getPropertyValue('--surface-2').trim() || '#13161c'

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      const matrixH = 54
      const streamH = h - matrixH
      const xStart = 58
      const xEnd = w - 126
      const topPad = 28
      const laneGap = (streamH - topPad - 10) / 6

      ctx.font = '500 10px "Geist Mono Variable", monospace'
      ctx.fillStyle = muted
      ctx.textAlign = 'left'
      ctx.fillText('KAFKA PARTITIONS', 14, 16)
      ctx.textAlign = 'right'
      ctx.fillText('CONSUMER GROUP', w - 16, 16)

      for (let p = 0; p < 6; p++) {
        const y = topPad + laneGap * (p + 0.5)
        const isHot = s.hotKey && p === 2
        ctx.strokeStyle = line
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(xStart, y)
        ctx.lineTo(xEnd, y)
        ctx.stroke()

        const lagFrac = Math.min(1, s.lags[p] / 380)
        const barW = (xEnd - xStart) * lagFrac
        ctx.fillStyle = isHot ? '#e5534b' : accent
        ctx.globalAlpha = isHot ? 0.46 : 0.24
        ctx.fillRect(xEnd - barW, y - 5, barW, 10)
        ctx.globalAlpha = 1

        ctx.fillStyle = isHot ? '#e5534b' : muted
        ctx.textAlign = 'left'
        ctx.fillText(`P-0${p}`, 14, y + 3)
      }

      for (let i = s.pulses.length - 1; i >= 0; i--) {
        const pl = s.pulses[i]
        pl.x += pl.v * dt
        if (pl.x >= 1) {
          s.pulses.splice(i, 1)
          continue
        }
        const px = xStart + pl.x * (xEnd - xStart)
        const py = topPad + laneGap * (pl.p + 0.5)
        ctx.fillStyle = s.hotKey && pl.p === 2 ? '#e5534b' : accent
        ctx.beginPath()
        ctx.arc(px, py, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }

      const wGap = (streamH - topPad - 10) / 3
      s.workers.forEach((wk, i) => {
        const wy = topPad + wGap * (i + 0.5)
        const wx = w - 58
        for (const p of [i * 2, i * 2 + 1]) {
          const py = topPad + laneGap * (p + 0.5)
          ctx.strokeStyle = wk.alive ? accent : line
          ctx.globalAlpha = wk.alive ? 0.32 : 0.1
          ctx.beginPath()
          ctx.moveTo(xEnd, py)
          ctx.bezierCurveTo(xEnd + 28, py, wx - 46, wy, wx - 34, wy)
          ctx.stroke()
          ctx.globalAlpha = 1
        }

        ctx.fillStyle = surface
        ctx.strokeStyle = wk.alive ? accent : '#e5534b'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.roundRect(wx - 34, wy - 13, 68, 26, 6)
        ctx.fill()
        ctx.stroke()

        ctx.fillStyle = wk.alive ? ink : '#e5534b'
        ctx.textAlign = 'center'
        ctx.fillText(wk.alive ? `W-0${wk.id}` : `BOOT ${wk.recoverIn.toFixed(1)}s`, wx, wy + 3.5)
      })

      // Bottom strip: Live 64-Bucket HyperLogLog Register Matrix
      const my = streamH + 6
      ctx.strokeStyle = line
      ctx.beginPath()
      ctx.moveTo(14, streamH)
      ctx.lineTo(w - 14, streamH)
      ctx.stroke()

      ctx.fillStyle = muted
      ctx.textAlign = 'left'
      ctx.font = '500 9.5px "Geist Mono Variable", monospace'
      ctx.fillText('1 KB HYPERLOGLOG REGISTER HEATMAP (64 SAMPLED LEADING-ZERO BUCKETS)', 14, my + 11)

      const cellCount = 64
      const availW = w - 28
      const cellW = availW / cellCount
      for (let b = 0; b < cellCount; b++) {
        const maxRank = Math.max(s.hll[b * 16], s.hll[b * 16 + 1], s.hll[b * 16 + 2])
        const intensity = Math.min(1, maxRank / 16)
        ctx.fillStyle = accent
        ctx.globalAlpha = 0.12 + intensity * 0.85
        ctx.fillRect(14 + b * cellW + 0.8, my + 18, Math.max(2, cellW - 1.8), 18)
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
  }, [finish])

  const errPct = stats.exactUsers > 0 ? ((Math.abs(stats.hllUsers - stats.exactUsers) / stats.exactUsers) * 100).toFixed(1) : '0.0'

  return (
    <div className="suite-workbench">
      <div className="suite-toolbar">
        <div className="seg-pill" role="group" aria-label="Stream delivery guarantee">
          <button
            type="button"
            className={exactlyOnce ? 'is-active' : ''}
            onClick={() => {
              setExactlyOnce(true)
              acoustic.tap(1.08)
              sayWhisper('STREAM', 'Idempotent atomic offsets enabled — worker crashes cannot inflate revenue.')
            }}
          >
            Exactly-Once
          </button>
          <button
            type="button"
            className={!exactlyOnce ? 'is-active' : ''}
            onClick={() => {
              setExactlyOnce(false)
              acoustic.tap(0.94)
              sayWhisper('RISK ARMED', 'At-Least-Once selected. Now hit "Kill Worker" to watch duplicate replay inflate revenue.')
            }}
          >
            At-Least-Once
          </button>
        </div>

        <div className="suite-toolbar__right">
          <button
            type="button"
            className={`switch-chip ${hotKey ? 'is-on' : ''}`}
            onClick={() => {
              setHotKey((v) => {
                const next = !v
                sayWhisper('HOT PARTITION', next ? 'Enterprise whale flooding Partition P-02 — watch consumer lag spike.' : 'Partition key salted — balanced throughput restored.')
                return next
              })
              acoustic.tap()
            }}
          >
            <span className="switch-chip__dot" />
            Whale Hot-Key (P-02)
          </button>
          <button type="button" className="btn-luxe btn-luxe--danger btn-luxe--sm" onClick={crashWorker}>
            Kill Worker
          </button>
        </div>
      </div>

      <canvas ref={cvRef} className="suite-canvas" aria-label="Live partitioned Kafka stream and HyperLogLog register matrix" />

      <div className="suite-kpis">
        <div>
          <span>Throughput</span>
          <strong>{stats.rate.toLocaleString('en-US')} ev/s</strong>
        </div>
        <div>
          <span>HyperLogLog (1.0 KB)</span>
          <strong>
            {stats.hllUsers.toLocaleString('en-US')} <small>({errPct}% err)</small>
          </strong>
        </div>
        <div>
          <span>Exact Set (RAM Heavy)</span>
          <strong>{stats.exactUsers.toLocaleString('en-US')}</strong>
        </div>
        <div>
          <span>Duplicate Billing Drift</span>
          <strong className={stats.driftUsd === 0 ? 'is-good' : 'is-bad'}>
            ${stats.driftUsd.toLocaleString('en-US')}
          </strong>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
 * SUITE 02 — SELF-HEALING DISTRIBUTED MESH & FRIDAY 16:59 DEPLOY
 * ═══════════════════════════════════════════════════════════════════════════ */
interface MeshNode {
  id: number
  alive: boolean
  load: number
  healTimer: number
}

function ClusterSuite() {
  const finish = useStore(appStore, (s) => s.finish)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const [cacheOn, setCacheOn] = useState(true)
  const [autoHeal, setAutoHeal] = useState(true)
  const [rps, setRps] = useState(640)
  const [readout, setReadout] = useState({ p99: 26, avail: '99.99%', healthy: 4, dbLoad: 24 })

  const sim = useRef({
    cacheOn: true,
    autoHeal: true,
    rps: 640,
    nodes: [
      { id: 1, alive: true, load: 0.35, healTimer: 0 },
      { id: 2, alive: true, load: 0.35, healTimer: 0 },
      { id: 3, alive: true, load: 0.35, healTimer: 0 },
      { id: 4, alive: true, load: 0.35, healTimer: 0 },
    ] as MeshNode[],
    packets: [] as { nodeIdx: number; t: number; hit: boolean }[],
    nodeCoords: [] as [number, number][],
    p99History: Array.from({ length: 56 }, () => 28),
  })
  sim.current.cacheOn = cacheOn
  sim.current.autoHeal = autoHeal
  sim.current.rps = rps

  const toggleNode = (index?: number) => {
    const s = sim.current
    const idx = index !== undefined ? index : s.nodes.findIndex((n) => n.alive)
    if (idx < 0) return
    const node = s.nodes[idx]
    if (node.alive) {
      node.alive = false
      node.healTimer = 4.6
      acoustic.thud()
      appStore.set((st) => ({ chaosTriggered: st.chaosTriggered + 1 }))
      const rem = s.nodes.filter((n) => n.alive).length
      notify(`API-0${node.id} assassinated — ${rem}/4 replicas absorbing load`)
      sayWhisper(
        'CHAOS MESH',
        rem === 0
          ? 'You just killed 100% of us-east-1. Even I need at least one server plugged into the wall.'
          : `API-0${node.id} down. Health-check rerouted traffic in <15ms — checkout didn’t even blink.`,
      )
    } else {
      node.alive = true
      node.healTimer = 0
      acoustic.tap(1.12)
      notify(`API-0${node.id} restored online`)
    }
    recordInteraction()
  }

  const triggerFridayDeploy = () => {
    const s = sim.current
    s.nodes[1].alive = false
    s.nodes[1].healTimer = 5.0
    s.nodes[2].alive = false
    s.nodes[2].healTimer = 6.2
    setRps(1150)
    acoustic.thud()
    recordInteraction()
    appStore.set((st) => ({ chaosTriggered: st.chaosTriggered + 1 }))
    notify('Friday 16:59 Unreviewed Deploy! 2 pods crashed + traffic surged to 1,150 rps')
    sayWhisper(
      'FRIDAY 16:59',
      cacheOn
        ? '50% of pods died at peak load, yet Redis L1 + circuit breakers kept Postgres alive. Crisis averted.'
        : '50% of pods died AND Redis is off — watch Postgres melt in real time.',
    )
  }

  const onCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const hitIdx = sim.current.nodeCoords.findIndex(([nx, ny]) => Math.abs(x - nx) < 48 && Math.abs(y - ny) < 20)
    if (hitIdx >= 0) toggleNode(hitIdx)
  }

  useEffect(() => {
    const cv = cvRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    let w = 1,
      h = 1,
      dpr = 1,
      visible = true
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
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)

    let raf = 0
    let last = performance.now()
    let uiAcc = 0

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = sim.current

      for (const n of s.nodes) {
        if (!n.alive && s.autoHeal) {
          n.healTimer -= dt
          if (n.healTimer <= 0) n.alive = true
        }
      }

      const aliveNodes = s.nodes.filter((n) => n.alive)
      const perNodeCap = 340
      const targetLoad = aliveNodes.length > 0 ? s.rps / (aliveNodes.length * perNodeCap) : 1.5
      for (const n of s.nodes) {
        const dest = n.alive ? Math.min(1.25, targetLoad) : 0
        n.load += (dest - n.load) * (1 - Math.exp(-dt * 6))
      }

      const dbRps = s.cacheOn ? s.rps * 0.22 : s.rps
      const dbUtil = Math.min(1.3, dbRps / 780)

      if (aliveNodes.length > 0 && s.packets.length < 75 && Math.random() < 0.76) {
        const pick = aliveNodes[(Math.random() * aliveNodes.length) | 0]
        s.packets.push({ nodeIdx: pick.id - 1, t: 0, hit: s.cacheOn && Math.random() < 0.78 })
      }

      uiAcc += dt
      if (uiAcc > 0.18) {
        uiAcc = 0
        const rho = Math.min(0.97, Math.max(targetLoad, dbUtil * 0.85))
        const p99 = aliveNodes.length === 0 ? 1800 : Math.round(16 + (14 / (1 - rho)) * (s.cacheOn ? 0.72 : 1.45))
        s.p99History.push(p99)
        if (s.p99History.length > 56) s.p99History.shift()
        const avail =
          aliveNodes.length === 0 ? '0.00%' : targetLoad > 1.02 ? `${Math.max(82, 100 - (targetLoad - 1) * 45).toFixed(1)}%` : '99.99%'
        setReadout({
          p99,
          avail,
          healthy: aliveNodes.length,
          dbLoad: Math.round(Math.min(100, dbUtil * 100)),
        })
      }

      const styles = getComputedStyle(document.documentElement)
      const accent = styles.getPropertyValue('--accent').trim() || '#e5c07b'
      const ink = styles.getPropertyValue('--ink').trim() || '#f4f3ef'
      const muted = styles.getPropertyValue('--ink-3').trim() || '#5f6470'
      const line = styles.getPropertyValue('--border-strong').trim() || 'rgba(255,255,255,0.14)'
      const surface = styles.getPropertyValue('--surface-2').trim() || '#13161c'

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      const scopeH = 52
      const meshH = h - scopeH
      const gw: [number, number] = [66, meshH / 2]
      const midX = w * 0.48
      const cachePt: [number, number] = [w - 82, meshH * 0.31]
      const dbPt: [number, number] = [w - 82, meshH * 0.71]

      const coords: [number, number][] = s.nodes.map((_, i) => [midX, 34 + ((meshH - 68) / 3) * i])
      s.nodeCoords = coords

      // Curved Bezier Fiber-Optic Wires
      s.nodes.forEach((n, i) => {
        const [nx, ny] = coords[i]
        ctx.strokeStyle = n.alive ? line : 'rgba(229,83,75,0.22)'
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.moveTo(gw[0] + 36, gw[1])
        ctx.bezierCurveTo(gw[0] + 95, gw[1], nx - 105, ny, nx - 46, ny)
        ctx.moveTo(nx + 46, ny)
        ctx.bezierCurveTo(nx + 96, ny, cachePt[0] - 96, cachePt[1], cachePt[0] - 44, cachePt[1])
        ctx.moveTo(nx + 46, ny)
        ctx.bezierCurveTo(nx + 96, ny, dbPt[0] - 96, dbPt[1], dbPt[0] - 44, dbPt[1])
        ctx.stroke()
      })

      // Packets gliding along Bezier paths
      const bezierPt = (x0: number, y0: number, cx1: number, cy1: number, cx2: number, cy2: number, x1: number, y1: number, t: number) => {
        const u = 1 - t
        return [
          u * u * u * x0 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x1,
          u * u * u * y0 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y1,
        ]
      }

      for (let i = s.packets.length - 1; i >= 0; i--) {
        const pk = s.packets[i]
        pk.t += dt * 1.05
        if (pk.t >= 1 || !s.nodes[pk.nodeIdx].alive) {
          s.packets.splice(i, 1)
          continue
        }
        const [nx, ny] = coords[pk.nodeIdx]
        let px = 0,
          py = 0
        if (pk.t < 0.5) {
          const k = pk.t * 2
          ;[px, py] = bezierPt(gw[0] + 36, gw[1], gw[0] + 95, gw[1], nx - 105, ny, nx - 46, ny, k)
        } else {
          const k = (pk.t - 0.5) * 2
          const dest = pk.hit ? cachePt : dbPt
          ;[px, py] = bezierPt(nx + 46, ny, nx + 96, ny, dest[0] - 96, dest[1], dest[0] - 44, dest[1], k)
        }
        ctx.fillStyle = pk.hit ? '#3dd68c' : accent
        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }

      const drawBox = (cx: number, cy: number, bw: number, bh: number, label: string, sub: string, border: string, fillFrac = 0) => {
        ctx.fillStyle = surface
        ctx.strokeStyle = border
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 7)
        ctx.fill()
        ctx.stroke()

        if (fillFrac > 0) {
          ctx.fillStyle = border
          ctx.globalAlpha = 0.16
          ctx.fillRect(cx - bw / 2 + 2, cy - bh / 2 + 2, (bw - 4) * Math.min(1, fillFrac), bh - 4)
          ctx.globalAlpha = 1
        }

        ctx.font = '600 10.5px "Geist Mono Variable", monospace'
        ctx.fillStyle = ink
        ctx.textAlign = 'center'
        ctx.fillText(label, cx, cy - 1)
        ctx.font = '400 9.5px "Geist Mono Variable", monospace'
        ctx.fillStyle = muted
        ctx.fillText(sub, cx, cy + 11)
      }

      drawBox(gw[0], gw[1], 76, 38, 'ANYCAST', `${s.rps} rps`, accent)
      s.nodes.forEach((n, i) => {
        const [nx, ny] = coords[i]
        const col = !n.alive ? '#e5534b' : n.load > 0.85 ? '#e5a93c' : '#3dd68c'
        drawBox(
          nx,
          ny,
          94,
          34,
          `API-0${n.id}`,
          n.alive ? `${Math.round(n.load * 100)}% · click` : s.autoHeal ? `heal ${n.healTimer.toFixed(1)}s` : 'DEAD',
          col,
          n.alive ? n.load : 0,
        )
      })
      drawBox(cachePt[0], cachePt[1], 90, 36, 'REDIS L1', s.cacheOn ? '78% hit' : 'BYPASSED', s.cacheOn ? '#3dd68c' : muted)
      drawBox(dbPt[0], dbPt[1], 90, 36, 'POSTGRES', `${Math.round(Math.min(100, dbUtil * 100))}% load`, dbUtil > 0.85 ? '#e5534b' : accent, dbUtil)

      // Bottom Live p99 Oscilloscope
      ctx.strokeStyle = line
      ctx.beginPath()
      ctx.moveTo(14, meshH)
      ctx.lineTo(w - 14, meshH)
      ctx.stroke()

      ctx.fillStyle = muted
      ctx.textAlign = 'left'
      ctx.font = '500 9.5px "Geist Mono Variable", monospace'
      ctx.fillText('LIVE P99 TAIL LATENCY OSCILLOSCOPE (CLICK ANY API NODE ABOVE TO ASSASSINATE IT)', 14, meshH + 14)

      const hist = s.p99History
      const maxP = Math.max(160, ...hist)
      ctx.beginPath()
      hist.forEach((val, idx) => {
        const sx = 14 + (idx / (hist.length - 1)) * (w - 28)
        const sy = h - 7 - Math.min(1, val / maxP) * 24
        if (idx === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      })
      const lastVal = hist[hist.length - 1] ?? 28
      ctx.strokeStyle = lastVal > 180 ? '#e5534b' : accent
      ctx.lineWidth = 1.6
      ctx.stroke()

      ctx.restore()
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [finish])

  return (
    <div className="suite-workbench">
      <div className="suite-toolbar">
        <div className="suite-switches">
          <button
            type="button"
            className={`switch-chip ${cacheOn ? 'is-on' : ''}`}
            onClick={() => {
              setCacheOn((v) => !v)
              acoustic.tap()
            }}
          >
            <span className="switch-chip__dot" />
            Redis L1 Shield
          </button>
          <button
            type="button"
            className={`switch-chip ${autoHeal ? 'is-on' : ''}`}
            onClick={() => {
              setAutoHeal((v) => !v)
              acoustic.tap()
            }}
          >
            <span className="switch-chip__dot" />
            Auto-Heal Supervisor
          </button>
        </div>

        <div className="suite-toolbar__right">
          <label className="inline-range" htmlFor="cluster-rps">
            <span>RPS</span>
            <input
              id="cluster-rps"
              type="range"
              min={250}
              max={1350}
              step={50}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
            />
          </label>
          <button type="button" className="btn-luxe btn-luxe--danger btn-luxe--sm" onClick={triggerFridayDeploy}>
            Friday 16:59 Deploy
          </button>
        </div>
      </div>

      <canvas
        ref={cvRef}
        className="suite-canvas is-clickable"
        onClick={onCanvasClick}
        aria-label="Interactive distributed service cluster. Click any API node to sever or restore it."
      />

      <div className="suite-kpis">
        <div>
          <span>Tail Latency (p99)</span>
          <strong className={readout.p99 <= 75 ? 'is-good' : readout.p99 <= 220 ? '' : 'is-bad'}>{readout.p99} ms</strong>
        </div>
        <div>
          <span>Checkout SLA</span>
          <strong>{readout.avail}</strong>
        </div>
        <div>
          <span>Healthy Pods</span>
          <strong>{readout.healthy} / 4 online</strong>
        </div>
        <div>
          <span>Postgres Load</span>
          <strong>{readout.dbLoad}%</strong>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
 * SUITE 03 — DUAL LIVE SYNAPSE TOPOLOGY + NEURAL BUYER INTENT PLANE
 * ═══════════════════════════════════════════════════════════════════════════ */
type PatternKind = 'spiral' | 'ring' | 'quadrant'
interface PtSample {
  x: number
  y: number
  yTrue: 0 | 1
  user?: boolean
}

function makePattern(kind: PatternKind): PtSample[] {
  const out: PtSample[] = []
  let seed = 19
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  if (kind === 'spiral') {
    for (let i = 0; i < 48; i++) {
      const r = (i / 48) * 0.78 + 0.08
      const a = (i / 48) * Math.PI * 2.35
      out.push({ x: r * Math.sin(a) + (rnd() - 0.5) * 0.08, y: r * Math.cos(a) + (rnd() - 0.5) * 0.08, yTrue: 1 })
      out.push({ x: -r * Math.sin(a) + (rnd() - 0.5) * 0.08, y: -r * Math.cos(a) + (rnd() - 0.5) * 0.08, yTrue: 0 })
    }
  } else if (kind === 'ring') {
    for (let i = 0; i < 92; i++) {
      const inner = i < 46
      const r = inner ? rnd() * 0.38 : 0.58 + rnd() * 0.26
      const a = rnd() * Math.PI * 2
      out.push({ x: r * Math.cos(a), y: r * Math.sin(a), yTrue: inner ? 1 : 0 })
    }
  } else {
    for (let i = 0; i < 92; i++) {
      const x = (rnd() * 2 - 1) * 0.84
      const y = (rnd() * 2 - 1) * 0.84
      if (Math.abs(x) < 0.09 || Math.abs(y) < 0.09) continue
      out.push({ x, y, yTrue: x * y > 0 ? 1 : 0 })
    }
  }
  return out
}

function initMlp() {
  const H = 7
  let s = 31
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1
  return {
    H,
    step: 0,
    w1: Float64Array.from({ length: H * 2 }, () => rnd() * 1.15),
    b1: new Float64Array(H),
    w2: Float64Array.from({ length: H * H }, () => rnd() * 0.75),
    b2: new Float64Array(H),
    w3: Float64Array.from({ length: H }, () => rnd() * 0.9),
    b3: 0,
    mw1: new Float64Array(H * 2),
    vw1: new Float64Array(H * 2),
    mw2: new Float64Array(H * H),
    vw2: new Float64Array(H * H),
    mw3: new Float64Array(H),
    vw3: new Float64Array(H),
  }
}

function predictMlp(m: ReturnType<typeof initMlp>, x: number, y: number, h1?: Float64Array, h2?: Float64Array): number {
  const H = m.H
  const a1 = h1 ?? new Float64Array(H)
  const a2 = h2 ?? new Float64Array(H)
  for (let i = 0; i < H; i++) a1[i] = Math.tanh(m.w1[i * 2] * x + m.w1[i * 2 + 1] * y + m.b1[i])
  for (let o = 0; o < H; o++) {
    let sum = m.b2[o]
    for (let i = 0; i < H; i++) sum += m.w2[o * H + i] * a1[i]
    a2[o] = Math.tanh(sum)
  }
  let out = m.b3
  for (let o = 0; o < H; o++) out += m.w3[o] * a2[o]
  return 1 / (1 + Math.exp(-Math.max(-18, Math.min(18, out))))
}

function stepMlp(m: ReturnType<typeof initMlp>, pts: PtSample[], lr = 0.045) {
  const H = m.H
  const n = pts.length
  if (!n) return { loss: 0, acc: 0 }
  const gw1 = new Float64Array(H * 2)
  const gb1 = new Float64Array(H)
  const gw2 = new Float64Array(H * H)
  const gb2 = new Float64Array(H)
  const gw3 = new Float64Array(H)
  let gb3 = 0
  const a1 = new Float64Array(H)
  const a2 = new Float64Array(H)
  const d2 = new Float64Array(H)

  let loss = 0,
    ok = 0
  for (const pt of pts) {
    const p = predictMlp(m, pt.x, pt.y, a1, a2)
    const pc = Math.max(1e-6, Math.min(1 - 1e-6, p))
    loss += -(pt.yTrue * Math.log(pc) + (1 - pt.yTrue) * Math.log(1 - pc))
    if ((p >= 0.5 ? 1 : 0) === pt.yTrue) ok++

    const dout = p - pt.yTrue
    gb3 += dout
    for (let o = 0; o < H; o++) {
      gw3[o] += dout * a2[o]
      d2[o] = dout * m.w3[o] * (1 - a2[o] * a2[o])
      gb2[o] += d2[o]
      for (let i = 0; i < H; i++) gw2[o * H + i] += d2[o] * a1[i]
    }
    for (let i = 0; i < H; i++) {
      let s = 0
      for (let o = 0; o < H; o++) s += m.w2[o * H + i] * d2[o]
      const d1 = s * (1 - a1[i] * a1[i])
      gb1[i] += d1
      gw1[i * 2] += d1 * pt.x
      gw1[i * 2 + 1] += d1 * pt.y
    }
  }

  m.step++
  const b1c = 1 - Math.pow(0.9, m.step)
  const b2c = 1 - Math.pow(0.999, m.step)
  const adam = (w: Float64Array, g: Float64Array, mw: Float64Array, vw: Float64Array) => {
    for (let i = 0; i < w.length; i++) {
      const gi = g[i] / n + 0.0015 * w[i]
      mw[i] = 0.9 * mw[i] + 0.1 * gi
      vw[i] = 0.999 * vw[i] + 0.001 * gi * gi
      w[i] -= (lr * (mw[i] / b1c)) / (Math.sqrt(vw[i] / b2c) + 1e-8)
    }
  }
  adam(m.w1, gw1, m.mw1, m.vw1)
  adam(m.w2, gw2, m.mw2, m.vw2)
  adam(m.w3, gw3, m.mw3, m.vw3)
  for (let i = 0; i < H; i++) {
    m.b1[i] -= lr * (gb1[i] / n)
    m.b2[i] -= lr * (gb2[i] / n)
  }
  m.b3 -= lr * (gb3 / n)
  return { loss: loss / n, acc: ok / n }
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return [229, 192, 123]
  const v = parseInt(clean, 16)
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}

const HEAT_RES = 48
const offCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null
if (offCanvas) {
  offCanvas.width = HEAT_RES
  offCanvas.height = HEAT_RES
}

function NeuralSuite() {
  const finish = useStore(appStore, (s) => s.finish)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const [pattern, setPattern] = useState<PatternKind>('spiral')
  const [dropClass, setDropClass] = useState<0 | 1>(1)
  const [metrics, setMetrics] = useState({ epoch: 0, acc: '50.0%', loss: '0.693', points: 96 })

  const state = useRef({
    mlp: initMlp(),
    pts: makePattern('spiral'),
  })

  useEffect(() => {
    state.current.mlp = initMlp()
    state.current.pts = makePattern(pattern)
  }, [pattern])

  useEffect(() => {
    const cv = cvRef.current
    if (!cv || !offCanvas) return
    const ctx = cv.getContext('2d')
    const octx = offCanvas.getContext('2d')
    if (!ctx || !octx) return

    let w = 1,
      h = 1,
      dpr = 1,
      visible = true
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
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)

    let raf = 0
    let frame = 0

    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) return
      const s = state.current

      let res = { loss: 0, acc: 0 }
      if (s.mlp.step < 1400) {
        for (let k = 0; k < 3; k++) res = stepMlp(s.mlp, s.pts)
        frame++
        if (frame % 5 === 0) {
          setMetrics({
            epoch: s.mlp.step,
            acc: `${(res.acc * 100).toFixed(1)}%`,
            loss: res.loss.toFixed(3),
            points: s.pts.length,
          })
        }
      }

      const styles = getComputedStyle(document.documentElement)
      const accentHex = styles.getPropertyValue('--accent').trim() || '#e5c07b'
      const bgHex = styles.getPropertyValue('--surface-1').trim() || '#0d0f13'
      const muted = styles.getPropertyValue('--ink-3').trim() || '#616774'
      const lineCol = styles.getPropertyValue('--border-strong').trim() || 'rgba(255,255,255,0.16)'
      const [ar, ag, ab] = hexToRgb(accentHex)
      const [br, bgc, bb] = hexToRgb(bgHex)

      const img = octx.createImageData(HEAT_RES, HEAT_RES)
      const px = img.data
      for (let gy = 0; gy < HEAT_RES; gy++) {
        const ny = 1 - (gy / (HEAT_RES - 1)) * 2
        for (let gx = 0; gx < HEAT_RES; gx++) {
          const nx = (gx / (HEAT_RES - 1)) * 2 - 1
          const p = predictMlp(s.mlp, nx, ny)
          const boundary = Math.exp(-Math.pow((p - 0.5) * 16, 2))
          const o = (gy * HEAT_RES + gx) * 4
          if (p >= 0.5) {
            const k = (p - 0.5) * 2 * 0.52
            px[o] = Math.min(255, br + (ar - br) * k + boundary * 135)
            px[o + 1] = Math.min(255, bgc + (ag - bgc) * k + boundary * 135)
            px[o + 2] = Math.min(255, bb + (ab - bb) * k + boundary * 135)
          } else {
            const k = (0.5 - p) * 2 * 0.35
            px[o] = Math.min(255, br + (229 - br) * k + boundary * 135)
            px[o + 1] = Math.min(255, bgc + (83 - bgc) * k + boundary * 135)
            px[o + 2] = Math.min(255, bb + (75 - bb) * k + boundary * 135)
          }
          px[o + 3] = 255
        }
      }
      octx.putImageData(img, 0, 0)

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      const showTopo = w >= 480
      const topoW = showTopo ? Math.round(w * 0.36) : 0
      const planeX = topoW
      const planeW = w - topoW

      // Right pane: Decision boundary heatmap + clickable samples
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(offCanvas, planeX, 0, planeW, h)

      for (const pt of s.pts) {
        const sx = planeX + ((pt.x + 1) / 2) * planeW
        const sy = ((1 - pt.y) / 2) * h
        ctx.beginPath()
        ctx.arc(sx, sy, pt.user ? 5.4 : 3.7, 0, Math.PI * 2)
        ctx.fillStyle = pt.yTrue === 1 ? accentHex : '#e5534b'
        ctx.fill()
        ctx.strokeStyle = bgHex
        ctx.lineWidth = 1.5
        ctx.stroke()
      }

      // Left pane: Live Learned Synapse Weight Graph [2 -> 7 -> 7 -> 1]
      if (showTopo) {
        ctx.fillStyle = bgHex
        ctx.fillRect(0, 0, topoW, h)
        ctx.strokeStyle = lineCol
        ctx.beginPath()
        ctx.moveTo(topoW, 0)
        ctx.lineTo(topoW, h)
        ctx.stroke()

        ctx.font = '500 9.5px "Geist Mono Variable", monospace'
        ctx.fillStyle = muted
        ctx.textAlign = 'left'
        ctx.fillText('LIVE ADAM SYNAPSES', 12, 16)

        const cols = [24, topoW * 0.36, topoW * 0.68, topoW - 22]
        const counts = [2, 7, 7, 1]
        const layerPts: [number, number][][] = counts.map((cnt, li) =>
          Array.from({ length: cnt }, (_, ni) => {
            const span = cnt === 1 ? 0 : h - 64
            const y = cnt === 1 ? h / 2 : 38 + (ni / (cnt - 1)) * span
            return [cols[li], y]
          }),
        )

        const drawSynapse = (p1: [number, number], p2: [number, number], weight: number) => {
          const mag = Math.min(1, Math.abs(weight) / 2.2)
          if (mag < 0.06) return
          ctx.beginPath()
          ctx.moveTo(p1[0], p1[1])
          ctx.lineTo(p2[0], p2[1])
          ctx.strokeStyle = weight >= 0 ? accentHex : '#e5534b'
          ctx.globalAlpha = 0.14 + mag * 0.72
          ctx.lineWidth = 0.5 + mag * 2.1
          ctx.stroke()
        }

        const H = s.mlp.H
        for (let i = 0; i < H; i++) {
          drawSynapse(layerPts[0][0], layerPts[1][i], s.mlp.w1[i * 2])
          drawSynapse(layerPts[0][1], layerPts[1][i], s.mlp.w1[i * 2 + 1])
        }
        for (let o = 0; o < H; o++) {
          for (let i = 0; i < H; i++) {
            drawSynapse(layerPts[1][i], layerPts[2][o], s.mlp.w2[o * H + i])
          }
          drawSynapse(layerPts[2][o], layerPts[3][0], s.mlp.w3[o])
        }
        ctx.globalAlpha = 1

        for (const colPts of layerPts) {
          for (const [nx, ny] of colPts) {
            ctx.beginPath()
            ctx.arc(nx, ny, 4.2, 0, Math.PI * 2)
            ctx.fillStyle = bgHex
            ctx.fill()
            ctx.strokeStyle = accentHex
            ctx.lineWidth = 1.4
            ctx.stroke()
          }
        }
      }

      ctx.restore()
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [finish])

  const onDropPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const topoW = r.width >= 480 ? r.width * 0.36 : 0
    const localX = e.clientX - r.left - topoW
    if (localX < 0) return
    const planeW = r.width - topoW
    const nx = Math.max(-0.94, Math.min(0.94, (localX / planeW) * 2 - 1))
    const ny = Math.max(-0.94, Math.min(0.94, 1 - ((e.clientY - r.top) / r.height) * 2))
    state.current.pts = [...state.current.pts, { x: nx, y: ny, yTrue: dropClass, user: true }]
    if (state.current.mlp.step >= 1400) state.current.mlp.step = 950
    acoustic.tap(dropClass === 1 ? 1.16 : 0.88)
    recordInteraction()
    sayWhisper(
      'LIVE BACKPROP',
      dropClass === 1
        ? 'Injected High-Intent Enterprise VP — watch the Adam synapses re-weight to capture them.'
        : 'Injected Free-Tier Tire-Kicker — boundary curving to protect your sales calendar.',
    )
  }

  return (
    <div className="suite-workbench">
      <div className="suite-toolbar">
        <div className="seg-pill" role="group" aria-label="Cohort distribution">
          {(['spiral', 'ring', 'quadrant'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={pattern === k ? 'is-active' : ''}
              onClick={() => {
                setPattern(k)
                acoustic.tap()
              }}
            >
              {k === 'spiral' ? 'Spiral Cohort' : k === 'ring' ? 'Enterprise Ring' : 'Quadrant XOR'}
            </button>
          ))}
        </div>

        <div className="suite-toolbar__right">
          <div className="seg-pill" role="group" aria-label="Click injection label">
            <button type="button" className={dropClass === 1 ? 'is-active' : ''} onClick={() => setDropClass(1)}>
              + Enterprise Buyer
            </button>
            <button type="button" className={dropClass === 0 ? 'is-active' : ''} onClick={() => setDropClass(0)}>
              − Tire-Kicker
            </button>
          </div>
        </div>
      </div>

      <canvas
        ref={cvRef}
        className="suite-canvas is-clickable"
        onPointerDown={onDropPoint}
        aria-label="Live neural network synapses and decision boundary. Click on the right heatmap to inject training points."
      />

      <div className="suite-kpis">
        <div>
          <span>Adam Epoch</span>
          <strong>{metrics.epoch}</strong>
        </div>
        <div>
          <span>Cohort Accuracy</span>
          <strong className="is-good">{metrics.acc}</strong>
        </div>
        <div>
          <span>Cross-Entropy Loss</span>
          <strong>{metrics.loss}</strong>
        </div>
        <div>
          <span>Training Points</span>
          <strong>{metrics.points} (click heatmap)</strong>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
 * SUITE 04 — COPY SURGERY DIFF + BAYESIAN POSTERIOR ENGINE
 * ═══════════════════════════════════════════════════════════════════════════ */
function logGamma(z: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]
  let x = z,
    y = z,
    tmp = x + 5.5
  tmp -= (x + 0.5) * Math.log(tmp)
  let ser = 1.000000000190015
  for (let j = 0; j < 6; j++) ser += c[j] / ++y
  return -tmp + Math.log((2.5066282746310005 * ser) / x)
}

function betaPdf(x: number, a: number, b: number): number {
  if (x <= 0 || x >= 1) return 0
  const lb = logGamma(a) + logGamma(b) - logGamma(a + b)
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lb)
}

const VAGUE_WORDS = new Set([
  'innovative',
  'solutions',
  'synergy',
  'end-to-end',
  'seamless',
  'seamlessly',
  'empower',
  'empowering',
  'next-gen',
  'next-generation',
  'transformation',
  'modern',
  'revolutionize',
  'smarter',
  'simpler',
  'cutting-edge',
])
const POWER_WORDS = new Set([
  'cut',
  'recover',
  'revenue',
  'reconcile',
  'real',
  'sub-second',
  'paid',
  'profit',
  'pipeline',
  'guarantee',
  'ship',
  'resolve',
  'zero',
  'seconds',
  'minutes',
  'bills',
])

function scoreHeadline(text: string) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9%$\s-]/g, '')
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return { score: 0, verdict: 'Type any headline above to dissect its conversion power.' }

  const hasNumber = /\d/.test(text)
  const vagueFound = words.filter((w) => VAGUE_WORDS.has(w))
  const powerCount = words.filter((w) => POWER_WORDS.has(w)).length

  const specificity = Math.min(100, (hasNumber ? 54 : 18) + powerCount * 17 - vagueFound.length * 22)
  const lengthPenalty = words.length < 4 ? 22 : words.length > 18 ? (words.length - 18) * 5 : 0
  const clarity = Math.max(10, Math.min(100, 90 - vagueFound.length * 24 - lengthPenalty))
  const total = Math.max(8, Math.min(99, Math.round(specificity * 0.58 + clarity * 0.42)))

  let verdict = 'High-status closer copy — quantified outcome, concrete mechanism, zero corporate filler.'
  if (vagueFound.length > 0) {
    verdict = `Buzzword allergy alert: kill "${vagueFound.slice(0, 3).join(', ')}" and replace with a dollar, percentage, or latency number.`
  } else if (!hasNumber) {
    verdict = 'Clean phrasing, but missing a concrete number (%, $, ms, or days) to anchor executive belief.'
  }

  return { score: total, verdict }
}

function BayesianSuite() {
  const [caseIdx, setCaseIdx] = useState(0)
  const [afterMode, setAfterMode] = useState(true)
  const activeCase = COPY_SURGERY_CASES[caseIdx]

  const [visitors, setVisitors] = useState(2400)
  const [convA, setConvA] = useState(74)
  const [convB, setConvB] = useState(106)
  const [headline, setHeadline] = useState<string>(COPY_SURGERY_CASES[0].strongHeadline)

  const selectSurgery = (idx: number, showAfter: boolean) => {
    setCaseIdx(idx)
    setAfterMode(showAfter)
    const c = COPY_SURGERY_CASES[idx]
    setHeadline(showAfter ? c.strongHeadline : c.weakHeadline)
    acoustic.tap(showAfter ? 1.12 : 0.86)
    recordInteraction()
    sayWhisper(
      showAfter ? 'CLOSER COPY' : 'BROCHURE FLUFF',
      showAfter ? c.strongWhy : c.weakFlaw,
    )
  }

  const stats = useMemo(() => {
    const aA = convA + 1,
      bA = Math.max(2, visitors - convA + 1)
    const aB = convB + 1,
      bB = Math.max(2, visitors - convB + 1)

    const minX = 0.008,
      maxX = 0.085,
      N = 110
    const dx = (maxX - minX) / (N - 1)
    const dA: number[] = []
    const dB: number[] = []
    let maxD = 1
    let cdfA = 0
    let pBWin = 0
    for (let i = 0; i < N; i++) {
      const x = minX + i * dx
      const pa = betaPdf(x, aA, bA)
      const pb = betaPdf(x, aB, bB)
      dA.push(pa)
      dB.push(pb)
      if (pa > maxD) maxD = pa
      if (pb > maxD) maxD = pb
      pBWin += pb * cdfA * dx
      cdfA += pa * dx
    }
    pBWin = Math.max(0.01, Math.min(0.999, pBWin))
    const rateA = convA / visitors
    const rateB = convB / visitors
    const lift = ((rateB - rateA) / Math.max(0.0001, rateA)) * 100

    const toPath = (arr: number[]) =>
      arr
        .map((v, i) => {
          const sx = (i / (N - 1)) * 520
          const sy = 118 - (v / maxD) * 98
          return `${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`
        })
        .join(' ')

    return {
      pathA: toPath(dA),
      pathB: toPath(dB),
      pBWin: (pBWin * 100).toFixed(1),
      lift: `${lift >= 0 ? '+' : ''}${lift.toFixed(1)}%`,
      rateA: (rateA * 100).toFixed(2),
      rateB: (rateB * 100).toFixed(2),
    }
  }, [visitors, convA, convB])

  const copyScore = useMemo(() => scoreHeadline(headline), [headline])

  const injectBatch = () => {
    setVisitors((v) => v + 600)
    setConvA((a) => a + 17 + ((Math.random() * 5) | 0))
    setConvB((b) => b + 26 + ((Math.random() * 6) | 0))
    acoustic.tap(1.1)
    recordInteraction()
  }

  return (
    <div className="suite-workbench">
      {/* Interactive Before / After Copy Surgery Bar */}
      <div className="suite-toolbar">
        <div className="seg-pill" role="group" aria-label="Copy teardown industry">
          {COPY_SURGERY_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={caseIdx === idx ? 'is-active' : ''}
              onClick={() => selectSurgery(idx, afterMode)}
            >
              {c.sector}
            </button>
          ))}
        </div>

        <div className="suite-toolbar__right">
          <div className="seg-pill" role="group" aria-label="Before or After Copy Surgery">
            <button
              type="button"
              className={!afterMode ? 'is-active is-danger-tab' : ''}
              onClick={() => selectSurgery(caseIdx, false)}
            >
              ❌ Brochure Copy
            </button>
            <button
              type="button"
              className={afterMode ? 'is-active' : ''}
              onClick={() => selectSurgery(caseIdx, true)}
            >
              ✦ Saad’s Rewrite
            </button>
          </div>
        </div>
      </div>

      <div className={`surgery-box ${afterMode ? 'is-strong' : 'is-weak'}`}>
        <div className="surgery-box__meta">
          <span>{afterMode ? 'AFTER · OUTCOME-ANCHORED POSITIONING' : 'BEFORE · POLITE AGENCY FLUFF'}</span>
          <strong>{afterMode ? activeCase.strongCvr : activeCase.weakCvr}</strong>
        </div>
        <h4 className="surgery-box__headline">“{afterMode ? activeCase.strongHeadline : activeCase.weakHeadline}”</h4>
        <p className="surgery-box__sub">{afterMode ? activeCase.strongSub : activeCase.weakSub}</p>
        <p className="surgery-box__note">
          <strong>Teardown:</strong> {afterMode ? activeCase.strongWhy : activeCase.weakFlaw}
        </p>
      </div>

      <div className="bayes-chart">
        <div className="bayes-chart__bar">
          <span>
            Bayesian Posterior: Brochure A ({stats.rateA}%) vs. Surgical B ({stats.rateB}%) · {visitors.toLocaleString()} visits
          </span>
          <button type="button" className="bayes-inject-btn" onClick={injectBatch}>
            +600 Live Visits
          </button>
        </div>
        <svg viewBox="0 0 520 124" role="img" aria-label="Bayesian Beta posterior distributions for Control A and Variant B">
          <line x1="0" y1="118" x2="520" y2="118" className="bayes-axis" />
          <path d={`${stats.pathA} L520,118 L0,118 Z`} className="bayes-area-a" />
          <path d={stats.pathA} className="bayes-line-a" />
          <path d={`${stats.pathB} L520,118 L0,118 Z`} className="bayes-area-b" />
          <path d={stats.pathB} className="bayes-line-b" />
        </svg>
      </div>

      <div className="copy-scorer">
        <div className="copy-scorer__head">
          <span>Test Your Own Landing-Page Headline Live</span>
          <span>Signal Score: {copyScore.score}/100</span>
        </div>
        <input
          id="headline-analyzer-input"
          className="copy-scorer__input"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Paste your current hero headline to roast or score it…"
        />
        <p className="copy-scorer__verdict">{copyScore.verdict}</p>
      </div>

      <div className="suite-kpis">
        <div>
          <span>P(Surgical Copy Wins)</span>
          <strong className="is-good">{stats.pBWin}%</strong>
        </div>
        <div>
          <span>Relative Revenue Lift</span>
          <strong>{stats.lift}</strong>
        </div>
        <div>
          <span>Headline Signal Score</span>
          <strong className={copyScore.score >= 75 ? 'is-good' : 'is-bad'}>{copyScore.score} / 100</strong>
        </div>
        <div>
          <span>Shipping Verdict</span>
          <strong>{Number(stats.pBWin) >= 95 ? 'Ship Variant B Now' : 'Gather Sample'}</strong>
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
 * MAIN SECTION — FOUR LIVE PROOF SUITES
 * ═══════════════════════════════════════════════════════════════════════════ */
export function InteractiveLabs() {
  const activeLab = useStore(appStore, (s) => s.activeLab)
  const meta = SUITE_META[activeLab]

  return (
    <section id="suites" className="section" data-section="suites">
      <div className="container">
        <div className="section-header reveal" data-ep="03" data-jp="実弾" data-world-hit>
          <div>
            <p className="eyebrow">EP.03 — Live Fire · Executable Engineering &amp; Sales Proof</p>
            <h2 className="section-title">
              Don’t trust adjectives. <em>Break my engines.</em>
            </h2>
          </div>
          <p className="section-aside">
            Portfolios full of static PNG mockups prove someone knows Figma. Every instrument below executes real
            distributed algorithms, backpropagation, and persuasion math live in your browser.
          </p>
        </div>

        <SalesPin sectionKey="suites" />

        <div className="suite-nav reveal" role="tablist" aria-label="Interactive proof suites">
          {SUITE_TABS.map((tab) => {
            const active = activeLab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`suite-tab-${tab.id}`}
                aria-selected={active}
                className={`suite-tab ${active ? 'is-active' : ''}`}
                onClick={() => {
                  recordLab(tab.id)
                  acoustic.tap(1.06)
                }}
              >
                <span className="suite-tab__num">{tab.num}</span>
                <strong className="suite-tab__title">{tab.title}</strong>
                <span className="suite-tab__domain">{tab.domain}</span>
              </button>
            )
          })}
        </div>

        <div className="suite-panel reveal" key={activeLab}>
          <div className="suite-spec">
            <span className="suite-spec__badge">
              SUITE {SUITE_TABS.find((t) => t.id === activeLab)?.num} · 60FPS IN-BROWSER
            </span>
            <h3 className="suite-spec__title">{meta.headline}</h3>
            <p className="suite-spec__problem">{meta.problem}</p>

            <div className="suite-spec__block">
              <span className="suite-spec__k">What you are touching</span>
              <ul>
                {meta.architecture.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="suite-spec__outcome">
              <span>Boardroom outcome</span>
              <strong>{meta.outcome}</strong>
            </div>
          </div>

          <div className="suite-stage">
            {activeLab === 'stream' && <StreamSuite />}
            {activeLab === 'cluster' && <ClusterSuite />}
            {activeLab === 'neural' && <NeuralSuite />}
            {activeLab === 'bayesian' && <BayesianSuite />}
          </div>
        </div>
      </div>
    </section>
  )
}
