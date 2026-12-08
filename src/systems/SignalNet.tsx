import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Metric, Seg, Slider } from '../components/ui'
import { unlock } from '../lib/achievements'
import { sfx } from '../lib/audio'

type DatasetId = 'spiral' | 'ring' | 'xor' | 'clusters'
type ActId = 'tanh' | 'relu' | 'sigmoid'

interface Sample {
  x: number // -1..1
  y: number // -1..1
  label: 0 | 1
  custom?: boolean
}

interface Layer {
  inSize: number
  outSize: number
  w: Float64Array
  b: Float64Array
  mw: Float64Array
  vw: Float64Array
  mb: Float64Array
  vb: Float64Array
  z: Float64Array
  a: Float64Array
}

interface Net {
  layers: Layer[]
  step: number
  act: ActId
  params: number
}

/* ── deterministic RNG for crisp reproducible datasets ────────────────────── */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeDataset(kind: DatasetId, seed = 42): Sample[] {
  const rnd = mulberry32(seed)
  const gauss = () => {
    const u = Math.max(1e-6, rnd())
    const v = rnd()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const pts: Sample[] = []

  if (kind === 'spiral') {
    const n = 56
    for (let i = 0; i < n; i++) {
      const r = (i / n) * 0.82 + 0.08
      const t = (1.75 * i) / n * Math.PI * 1.45
      pts.push({
        x: Math.max(-0.95, Math.min(0.95, r * Math.sin(t) + gauss() * 0.055)),
        y: Math.max(-0.95, Math.min(0.95, r * Math.cos(t) + gauss() * 0.055)),
        label: 1,
      })
      pts.push({
        x: Math.max(-0.95, Math.min(0.95, -r * Math.sin(t) + gauss() * 0.055)),
        y: Math.max(-0.95, Math.min(0.95, -r * Math.cos(t) + gauss() * 0.055)),
        label: 0,
      })
    }
  } else if (kind === 'ring') {
    for (let i = 0; i < 110; i++) {
      const inner = i < 55
      const r = inner ? rnd() * 0.42 : 0.62 + rnd() * 0.28
      const a = rnd() * Math.PI * 2
      pts.push({
        x: Math.max(-0.95, Math.min(0.95, r * Math.cos(a) + gauss() * 0.035)),
        y: Math.max(-0.95, Math.min(0.95, r * Math.sin(a) + gauss() * 0.035)),
        label: inner ? 1 : 0,
      })
    }
  } else if (kind === 'xor') {
    for (let i = 0; i < 112; i++) {
      const x = (rnd() * 2 - 1) * 0.88
      const y = (rnd() * 2 - 1) * 0.88
      if (Math.abs(x) < 0.1 || Math.abs(y) < 0.1) continue
      const label: 0 | 1 = (x > 0) === (y > 0) ? 1 : 0
      pts.push({ x, y, label })
    }
  } else {
    const centers: [number, number, 0 | 1][] = [
      [-0.5, -0.45, 1],
      [0.48, 0.48, 1],
      [-0.48, 0.5, 0],
      [0.52, -0.44, 0],
      [0.0, 0.0, 1],
    ]
    for (let i = 0; i < 115; i++) {
      const [cx, cy, label] = centers[i % centers.length]
      pts.push({
        x: Math.max(-0.95, Math.min(0.95, cx + gauss() * 0.18)),
        y: Math.max(-0.95, Math.min(0.95, cy + gauss() * 0.18)),
        label,
      })
    }
  }
  return pts
}

/* ── Real MLP + Analytical Backprop + Adam Optimizer ──────────────────────── */
function createLayer(inSize: number, outSize: number, rnd: () => number): Layer {
  const scale = Math.sqrt(2 / (inSize + outSize))
  const w = new Float64Array(inSize * outSize)
  for (let i = 0; i < w.length; i++) w[i] = (rnd() * 2 - 1) * scale * 1.4
  const b = new Float64Array(outSize)
  return {
    inSize,
    outSize,
    w,
    b,
    mw: new Float64Array(w.length),
    vw: new Float64Array(w.length),
    mb: new Float64Array(outSize),
    vb: new Float64Array(outSize),
    z: new Float64Array(outSize),
    a: new Float64Array(outSize),
  }
}

function createNet(hidden: number, act: ActId, seed: number): Net {
  const rnd = mulberry32(seed)
  const dims = [2, hidden, hidden, 1]
  const layers: Layer[] = []
  let params = 0
  for (let i = 0; i < dims.length - 1; i++) {
    const l = createLayer(dims[i], dims[i + 1], rnd)
    layers.push(l)
    params += l.w.length + l.b.length
  }
  return { layers, step: 0, act, params }
}

function activate(z: number, act: ActId): number {
  if (act === 'tanh') return Math.tanh(z)
  if (act === 'relu') return z > 0 ? z : 0.05 * z // leaky relu for smooth zero-dead gradients
  return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))))
}

function dActivate(z: number, a: number, act: ActId): number {
  if (act === 'tanh') return 1 - a * a
  if (act === 'relu') return z > 0 ? 1 : 0.05
  return a * (1 - a)
}

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-Math.max(-24, Math.min(24, z))))
}

function forward(net: Net, x: number, y: number): number {
  const input = [x, y]
  for (let li = 0; li < net.layers.length; li++) {
    const l = net.layers[li]
    const prev = li === 0 ? input : net.layers[li - 1].a
    const isOut = li === net.layers.length - 1
    for (let o = 0; o < l.outSize; o++) {
      let sum = l.b[o]
      const row = o * l.inSize
      for (let i = 0; i < l.inSize; i++) sum += l.w[row + i] * prev[i]
      l.z[o] = sum
      l.a[o] = isOut ? sigmoid(sum) : activate(sum, net.act)
    }
  }
  return net.layers[net.layers.length - 1].a[0]
}

function trainEpoch(net: Net, data: Sample[], lr: number, l2: number) {
  const n = data.length
  if (n === 0) return { loss: 0, acc: 0 }

  const gW = net.layers.map((l) => new Float64Array(l.w.length))
  const gB = net.layers.map((l) => new Float64Array(l.b.length))
  const deltas = net.layers.map((l) => new Float64Array(l.outSize))

  let loss = 0
  let correct = 0

  for (let s = 0; s < n; s++) {
    const pt = data[s]
    const pred = forward(net, pt.x, pt.y)
    const p = Math.max(1e-7, Math.min(1 - 1e-7, pred))
    loss += -(pt.label * Math.log(p) + (1 - pt.label) * Math.log(1 - p))
    if ((pred >= 0.5 ? 1 : 0) === pt.label) correct++

    // Output layer BCE + sigmoid derivative: (pred - label)
    const last = net.layers.length - 1
    deltas[last][0] = pred - pt.label

    // Backprop hidden layers
    for (let li = last - 1; li >= 0; li--) {
      const curr = net.layers[li]
      const next = net.layers[li + 1]
      const nextD = deltas[li + 1]
      const currD = deltas[li]
      for (let i = 0; i < curr.outSize; i++) {
        let sum = 0
        for (let o = 0; o < next.outSize; o++) sum += next.w[o * next.inSize + i] * nextD[o]
        currD[i] = sum * dActivate(curr.z[i], curr.a[i], net.act)
      }
    }

    // Accumulate gradients
    for (let li = 0; li < net.layers.length; li++) {
      const l = net.layers[li]
      const prev = li === 0 ? [pt.x, pt.y] : net.layers[li - 1].a
      const d = deltas[li]
      const gw = gW[li]
      const gb = gB[li]
      for (let o = 0; o < l.outSize; o++) {
        const dob = d[o]
        gb[o] += dob
        const row = o * l.inSize
        for (let i = 0; i < l.inSize; i++) gw[row + i] += dob * prev[i]
      }
    }
  }

  // Adam update
  net.step++
  const b1 = 0.9
  const b2 = 0.999
  const eps = 1e-8
  const b1c = 1 - Math.pow(b1, net.step)
  const b2c = 1 - Math.pow(b2, net.step)

  for (let li = 0; li < net.layers.length; li++) {
    const l = net.layers[li]
    const gw = gW[li]
    const gb = gB[li]
    for (let i = 0; i < l.w.length; i++) {
      const g = gw[i] / n + l2 * l.w[i]
      l.mw[i] = b1 * l.mw[i] + (1 - b1) * g
      l.vw[i] = b2 * l.vw[i] + (1 - b2) * g * g
      const mHat = l.mw[i] / b1c
      const vHat = l.vw[i] / b2c
      l.w[i] -= (lr * mHat) / (Math.sqrt(vHat) + eps)
    }
    for (let o = 0; o < l.b.length; o++) {
      const g = gb[o] / n
      l.mb[o] = b1 * l.mb[o] + (1 - b1) * g
      l.vb[o] = b2 * l.vb[o] + (1 - b2) * g * g
      const mHat = l.mb[o] / b1c
      const vHat = l.vb[o] / b2c
      l.b[o] -= (lr * mHat) / (Math.sqrt(vHat) + eps)
    }
  }

  return { loss: loss / n, acc: correct / n }
}

/* ── Canvas Renderers ─────────────────────────────────────────────────────── */
const GRID = 56
const heatBuf = typeof document !== 'undefined' ? document.createElement('canvas') : null
if (heatBuf) {
  heatBuf.width = GRID
  heatBuf.height = GRID
}

function drawDecisionField(cv: HTMLCanvasElement, net: Net, data: Sample[], hover: [number, number] | null) {
  const r = cv.getBoundingClientRect()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = Math.max(1, Math.round(r.width))
  const h = Math.max(1, Math.round(r.height))
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
  }
  const ctx = cv.getContext('2d')
  if (!ctx || !heatBuf) return
  const hctx = heatBuf.getContext('2d')
  if (!hctx) return

  // Compute continuous 56x56 probability heatmap
  const img = hctx.createImageData(GRID, GRID)
  const px = img.data
  for (let gy = 0; gy < GRID; gy++) {
    const ny = 1 - (gy / (GRID - 1)) * 2
    for (let gx = 0; gx < GRID; gx++) {
      const nx = (gx / (GRID - 1)) * 2 - 1
      const p = forward(net, nx, ny)
      const idx = (gy * GRID + gx) * 4

      // Distance to decision boundary p = 0.5
      const edge = Math.exp(-Math.pow((p - 0.5) * 18, 2))

      let cr: number, cg: number, cb: number
      if (p >= 0.5) {
        const t = (p - 0.5) * 2
        // Deep obsidian -> Acid Volt #D9FF00
        cr = 8 + t * 185
        cg = 11 + t * 218
        cb = 16 + t * 6
      } else {
        const t = (0.5 - p) * 2
        // Deep obsidian -> Sakuga Crimson #FF003C
        cr = 10 + t * 225
        cg = 6 + t * 8
        cb = 16 + t * 56
      }
      // Razor-sharp luminous white-cyan decision isoline
      cr = Math.min(255, cr + edge * 210)
      cg = Math.min(255, cg + edge * 245)
      cb = Math.min(255, cb + edge * 255)

      px[idx] = cr
      px[idx + 1] = cg
      px[idx + 2] = cb
      px[idx + 3] = 255
    }
  }
  hctx.putImageData(img, 0, 0)

  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(heatBuf, 0, 0, w, h)

  // Subtle coordinate crosshairs
  ctx.strokeStyle = 'rgba(0,240,255,0.16)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(w / 2, 0)
  ctx.lineTo(w / 2, h)
  ctx.moveTo(0, h / 2)
  ctx.lineTo(w, h / 2)
  ctx.stroke()

  // Draw data points
  for (const pt of data) {
    const sx = ((pt.x + 1) / 2) * w
    const sy = ((1 - pt.y) / 2) * h
    const pred = forward(net, pt.x, pt.y)
    const wrong = (pred >= 0.5 ? 1 : 0) !== pt.label

    if (wrong) {
      ctx.beginPath()
      ctx.arc(sx, sy, 8.5, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.lineWidth = 1.3
      ctx.stroke()
    }

    ctx.beginPath()
    ctx.arc(sx, sy, pt.custom ? 5.8 : 4.3, 0, Math.PI * 2)
    ctx.fillStyle = pt.label === 1 ? '#d9ff00' : '#ff003c'
    ctx.fill()
    ctx.strokeStyle = '#040508'
    ctx.lineWidth = 1.8
    ctx.stroke()
  }

  // Hover live inference reticle
  if (hover) {
    const [hx, hy] = hover
    const pred = forward(net, hx, hy)
    const sx = ((hx + 1) / 2) * w
    const sy = ((1 - hy) / 2) * h
    ctx.strokeStyle = 'rgba(242,245,248,0.65)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(sx, sy, 10, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(6,7,9,0.86)'
    const label = `P(CONVERT) = ${(pred * 100).toFixed(1)}%`
    ctx.font = '600 10px "Geist Mono Variable", monospace'
    const tw = ctx.measureText(label).width + 12
    const bx = Math.min(w - tw - 8, Math.max(8, sx + 12))
    const by = Math.max(8, sy - 24)
    ctx.fillRect(bx, by, tw, 18)
    ctx.strokeStyle = pred >= 0.5 ? '#c8ff00' : '#ff3d00'
    ctx.strokeRect(bx, by, tw, 18)
    ctx.fillStyle = '#f2f5f8'
    ctx.fillText(label, bx + 6, by + 12.5)
  }

  ctx.restore()
}

function drawTopology(cv: HTMLCanvasElement, net: Net) {
  const r = cv.getBoundingClientRect()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = Math.max(1, Math.round(r.width))
  const h = Math.max(1, Math.round(r.height))
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
  }
  const ctx = cv.getContext('2d')
  if (!ctx) return

  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.fillStyle = '#090b0e'
  ctx.fillRect(0, 0, w, h)

  const sizes = [2, ...net.layers.map((l) => l.outSize)]
  const cols = sizes.length
  const padX = 30
  const padY = 24
  const stepX = (w - padX * 2) / (cols - 1)

  const pos: [number, number][][] = sizes.map((cnt, ci) => {
    const x = padX + ci * stepX
    const span = h - padY * 2
    return Array.from({ length: cnt }, (_, ni) => {
      const y = cnt === 1 ? h / 2 : padY + (ni / (cnt - 1)) * span
      return [x, y]
    })
  })

  // Draw weighted synapses
  for (let li = 0; li < net.layers.length; li++) {
    const l = net.layers[li]
    for (let o = 0; o < l.outSize; o++) {
      for (let i = 0; i < l.inSize; i++) {
        const wt = l.w[o * l.inSize + i]
        const mag = Math.min(1, Math.abs(wt) / 3.2)
        if (mag < 0.03) continue
        const [x1, y1] = pos[li][i]
        const [x2, y2] = pos[li + 1][o]
        ctx.strokeStyle = wt >= 0 ? `rgba(200,255,0,${0.12 + mag * 0.72})` : `rgba(255,61,0,${0.12 + mag * 0.72})`
        ctx.lineWidth = 0.6 + mag * 2.2
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
    }
  }

  // Draw neurons
  const labels = ['IN', 'H1', 'H2', 'OUT']
  ctx.font = '500 9px "Geist Mono Variable", monospace'
  ctx.textAlign = 'center'

  for (let ci = 0; ci < cols; ci++) {
    ctx.fillStyle = 'rgba(155,164,176,0.65)'
    ctx.fillText(labels[ci], padX + ci * stepX, 13)
    for (let ni = 0; ni < sizes[ci]; ni++) {
      const [x, y] = pos[ci][ni]
      const actVal = ci === 0 ? 0.5 : net.layers[ci - 1].a[ni]
      const glow = Math.max(0, Math.min(1, Math.abs(actVal)))
      ctx.beginPath()
      ctx.arc(x, y, ci === 0 || ci === cols - 1 ? 6 : 5, 0, Math.PI * 2)
      ctx.fillStyle = '#0e1116'
      ctx.fill()
      ctx.lineWidth = 1.6
      ctx.strokeStyle = ci === 0 ? '#00e5ff' : actVal >= 0 ? `rgba(200,255,0,${0.4 + glow * 0.6})` : `rgba(255,61,0,${0.4 + glow * 0.6})`
      ctx.stroke()
    }
  }

  ctx.restore()
}

function drawSpark(cv: HTMLCanvasElement, lossHist: number[], accHist: number[]) {
  const r = cv.getBoundingClientRect()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = Math.max(1, Math.round(r.width))
  const h = Math.max(1, Math.round(r.height))
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
  }
  const ctx = cv.getContext('2d')
  if (!ctx) return
  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.fillStyle = '#090b0e'
  ctx.fillRect(0, 0, w, h)

  // Baseline
  ctx.strokeStyle = 'rgba(232,240,248,0.08)'
  ctx.beginPath()
  ctx.moveTo(0, h * 0.5)
  ctx.lineTo(w, h * 0.5)
  ctx.stroke()

  if (lossHist.length > 1) {
    // Loss curve (Thermal Orange)
    ctx.strokeStyle = '#ff3d00'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    lossHist.forEach((v, i) => {
      const x = (i / (lossHist.length - 1)) * w
      const y = h - 6 - Math.min(1, v / 1.2) * (h - 14)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    // Accuracy curve (Acid Volt)
    ctx.strokeStyle = '#c8ff00'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    accHist.forEach((v, i) => {
      const x = (i / (accHist.length - 1)) * w
      const y = h - 6 - Math.max(0, Math.min(1, v)) * (h - 14)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
  }

  ctx.font = '500 9px "Geist Mono Variable", monospace'
  ctx.fillStyle = '#c8ff00'
  ctx.fillText('ACC', 8, 13)
  ctx.fillStyle = '#ff3d00'
  ctx.fillText('LOSS', 36, 13)
  ctx.restore()
}

export default function SignalNet() {
  const fieldRef = useRef<HTMLCanvasElement>(null)
  const topoRef = useRef<HTMLCanvasElement>(null)
  const sparkRef = useRef<HTMLCanvasElement>(null)

  const [dataset, setDataset] = useState<DatasetId>('spiral')
  const [hidden, setHidden] = useState<number>(6)
  const [act, setAct] = useState<ActId>('tanh')
  const [lr, setLr] = useState<number>(0.05)
  const [l2, setL2] = useState<number>(0.002)
  const [running, setRunning] = useState<boolean>(true)
  const [injectClass, setInjectClass] = useState<0 | 1>(1)

  const [stats, setStats] = useState({ epoch: 0, loss: 0.693, acc: 0.5, params: 67, samples: 112 })
  const [customCount, setCustomCount] = useState(0)

  const state = useRef({
    net: createNet(6, 'tanh', 101),
    data: makeDataset('spiral', 42),
    lossHist: [] as number[],
    accHist: [] as number[],
    hover: null as [number, number] | null,
    visible: true,
    seed: 101,
  })

  const cfg = useRef({ lr, l2, running })
  cfg.current = { lr, l2, running }

  const rebuild = useCallback((ds: DatasetId, h: number, a: ActId, keepData = false) => {
    const s = state.current
    s.seed += 17
    if (!keepData) {
      s.data = makeDataset(ds, 42)
      setCustomCount(0)
    }
    s.net = createNet(h, a, s.seed)
    s.lossHist = []
    s.accHist = []
    setStats({ epoch: 0, loss: 0.693, acc: 0.5, params: s.net.params, samples: s.data.length })
  }, [])

  useEffect(() => {
    rebuild(dataset, hidden, act, false)
  }, [dataset, hidden, act, rebuild])

  useEffect(() => {
    const field = fieldRef.current!
    const io = new IntersectionObserver(([e]) => (state.current.visible = e.isIntersecting), { rootMargin: '120px' })
    io.observe(field)

    let raf = 0
    let tickCount = 0

    const loop = () => {
      raf = requestAnimationFrame(loop)
      const s = state.current
      if (!s.visible || document.hidden) return

      if (cfg.current.running && s.net.step < 2400) {
        // 3 epochs per frame = lightning-fast visual convergence
        let res = { loss: 0, acc: 0 }
        for (let k = 0; k < 3; k++) {
          res = trainEpoch(s.net, s.data, cfg.current.lr, cfg.current.l2)
        }
        s.lossHist.push(res.loss)
        s.accHist.push(res.acc)
        if (s.lossHist.length > 140) {
          s.lossHist.shift()
          s.accHist.shift()
        }
        tickCount++
        if (tickCount % 4 === 0) {
          setStats({
            epoch: s.net.step,
            loss: res.loss,
            acc: res.acc,
            params: s.net.params,
            samples: s.data.length,
          })
        }
      }

      if (fieldRef.current) drawDecisionField(fieldRef.current, s.net, s.data, s.hover)
      if (topoRef.current) drawTopology(topoRef.current, s.net)
      if (sparkRef.current) drawSpark(sparkRef.current, s.lossHist, s.accHist)
    }

    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const onFieldMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1
    const ny = 1 - ((e.clientY - r.top) / r.height) * 2
    state.current.hover = [Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny))]
  }

  const onFieldDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const nx = Math.max(-0.96, Math.min(0.96, ((e.clientX - r.left) / r.width) * 2 - 1))
    const ny = Math.max(-0.96, Math.min(0.96, 1 - ((e.clientY - r.top) / r.height) * 2))
    const cls: 0 | 1 = e.shiftKey ? (injectClass === 1 ? 0 : 1) : injectClass
    state.current.data = [...state.current.data, { x: nx, y: ny, label: cls, custom: true }]
    setCustomCount((c) => c + 1)
    // Wake training if converged
    if (state.current.net.step >= 2400) state.current.net.step = 1800
    setRunning(true)
    sfx.tick(cls === 1 ? 1.25 : 0.78)
    unlock('signalnet')
  }

  return (
    <div className="snet">
      <div className="demo__toolbar">
        <Seg
          label="Dataset"
          value={dataset}
          onChange={(v) => {
            setDataset(v)
            sfx.tick(1.05)
          }}
          options={[
            { value: 'spiral', label: 'Churn Spiral' },
            { value: 'ring', label: 'Whale Ring' },
            { value: 'xor', label: 'Fraud XOR' },
            { value: 'clusters', label: 'Lead Clusters' },
          ]}
        />
        <div className="btnrow">
          <button
            className={`btn btn--sm ${running ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => {
              setRunning((r) => !r)
              sfx.tick()
            }}
          >
            {running ? 'Pause' : 'Train'}
          </button>
          <button
            className="btn btn--sm btn--ghost"
            onClick={() => {
              rebuild(dataset, hidden, act, true)
              setRunning(true)
              sfx.tick(0.9)
            }}
          >
            Re-init weights
          </button>
        </div>
      </div>

      <div className="metrics metrics--5">
        <Metric label="Epoch" value={String(stats.epoch)} sub="Adam · full batch" />
        <Metric
          label="Accuracy"
          value={`${(stats.acc * 100).toFixed(1)}%`}
          tone={stats.acc >= 0.92 ? 'good' : stats.acc >= 0.75 ? 'accent' : 'warn'}
          sub={`${stats.samples} points (${customCount} yours)`}
        />
        <Metric
          label="BCE Loss"
          value={stats.loss.toFixed(3)}
          tone={stats.loss < 0.2 ? 'good' : stats.loss < 0.45 ? 'warn' : 'bad'}
          sub="binary cross-entropy"
        />
        <Metric label="Architecture" value={`2→${hidden}→${hidden}→1`} sub={`${stats.params} live weights`} />
        <Metric label="Activation" value={act.toUpperCase()} sub={`lr ${lr.toFixed(3)} · L2 ${l2.toFixed(3)}`} />
      </div>

      <div className="snet__grid">
        <div className="snet__stage">
          <canvas
            ref={fieldRef}
            className="snet__field"
            onPointerMove={onFieldMove}
            onPointerLeave={() => (state.current.hover = null)}
            onPointerDown={onFieldDown}
            data-cursor="inject"
            role="img"
            aria-label="Live neural network 2D decision boundary heatmap. Click anywhere to inject a new labeled training point."
          />
          <div className="snet__legend">
            <span>
              <i className="snet__dot snet__dot--pos" /> + Convert
            </span>
            <span>
              <i className="snet__dot snet__dot--neg" /> − Churn
            </span>
            <span className="snet__hint">Click plot to inject live points · Shift+Click flips class</span>
          </div>
        </div>

        <div className="snet__side">
          <div className="panel snet__panel">
            <div className="panel__k">Synapse topology · live weights</div>
            <canvas ref={topoRef} className="snet__topo" />
          </div>
          <div className="panel snet__panel">
            <div className="panel__k">Convergence · Accuracy vs BCE Loss</div>
            <canvas ref={sparkRef} className="snet__spark" />
          </div>
        </div>
      </div>

      <div className="snet__controls">
        <Seg
          label="Inject point class"
          value={String(injectClass) as '1' | '0'}
          onChange={(v) => {
            setInjectClass(v === '1' ? 1 : 0)
            sfx.tick()
          }}
          options={[
            { value: '1', label: '+ Convert' },
            { value: '0', label: '− Churn' },
          ]}
        />
        <Seg
          label="Hidden width"
          value={String(hidden) as '4' | '6' | '8'}
          onChange={(v) => {
            setHidden(Number(v))
            sfx.tick()
          }}
          options={[
            { value: '4', label: '4×4' },
            { value: '6', label: '6×6' },
            { value: '8', label: '8×8' },
          ]}
        />
        <Seg
          label="Activation"
          value={act}
          onChange={(v) => {
            setAct(v)
            sfx.tick()
          }}
          options={[
            { value: 'tanh', label: 'Tanh' },
            { value: 'relu', label: 'Leaky ReLU' },
            { value: 'sigmoid', label: 'Sigmoid' },
          ]}
        />
        <Slider label="Learning rate" value={lr} min={0.005} max={0.12} step={0.005} onChange={setLr} format={(v) => v.toFixed(3)} />
        <Slider label="L2 weight decay" value={l2} min={0} max={0.02} step={0.001} onChange={setL2} format={(v) => v.toFixed(3)} />
      </div>

      <div className="demo__foot">
        <span>real analytical backprop + Adam optimizer in pure TypeScript — zero ML packages</span>
        <span>click anywhere on the decision plane to bend the model live</span>
      </div>
    </div>
  )
}
