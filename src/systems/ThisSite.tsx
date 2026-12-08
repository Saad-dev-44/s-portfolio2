import { useEffect, useState } from 'react'
import { useStore } from '../lib/store'
import { leads } from '../lib/leads'
import { Metric } from '../components/ui'
import { bytes, num } from '../lib/format'

interface BuildStats {
  js: number
  jsGz: number
  css: number
  cssGz: number
  chunks: number
}

// Replaced at build time by the sb-build-stats Vite plugin with the real, measured bundle.
// Read through globalThis so the minifier can't constant-fold the placeholder away.
const RAW: string = (globalThis as unknown as { __sbStats?: string }).__sbStats ?? '__SB_BUILD_STATS__'
let BUILD: BuildStats | null = null
try {
  BUILD = RAW.startsWith('{') ? (JSON.parse(RAW) as BuildStats) : null
} catch {
  BUILD = null
}

const NODES = [
  { id: 'build', x: 20, y: 24, w: 132, label: 'Vite · Rolldown', sub: 'build + stats plugin', d: 'Compiles strict TypeScript, splits all 9 systems into lazy chunks, and measures the real gzipped output at compile time.' },
  { id: 'cdn', x: 20, y: 124, w: 132, label: 'Static bundle', sub: 'any CDN · zero server', d: 'Zero backend, zero cold starts, zero tracking servers. Deploys cleanly anywhere from GitHub Pages to Vercel or Cloudflare.' },
  { id: 'shell', x: 214, y: 124, w: 132, label: 'React 19 shell', sub: 'command deck · HUD', d: 'React 19 renders the Neon Carbon shell. Global state is a 35-line store on useSyncExternalStore — no Redux, no Zustand.' },
  { id: 'systems', x: 408, y: 24, w: 152, label: 'Systems ×9', sub: 'bay-mounted · lazy', d: 'Nine interactive engines (including WebGL2 Zellige, Kafka Data River & MLP Signal Net). Mounted on-demand inside the Command Deck.' },
  { id: 'canvas', x: 408, y: 104, w: 152, label: 'WebGL2 + Audio', sub: 'SDF + synth loops', d: 'Raw GLSL ES 3.00 3D raymarching for the Carbon Reactor, Canvas2D physics loops, and a zero-asset procedural Web Audio synthesizer.' },
  { id: 'bus', x: 214, y: 224, w: 132, label: 'Event bus', sub: 'behaviour signals', d: 'Every meaningful interaction becomes a structured event feeding Lead Radar, Achievements, Overclock HUD and the Terminal.' },
  { id: 'radar', x: 408, y: 184, w: 152, label: 'Lead Radar', sub: 'scoring · rules engine', d: 'Weighted behavioral scoring + stage state machine + next-best-action engine running 100% on-device.' },
  { id: 'xray', x: 408, y: 244, w: 70, label: 'Modes', sub: 'X · B · P', d: 'Three full-page overlays via CSS custom properties: X-Ray persuasion notes, CAD Blueprint measurements, and Thermal Overclock.' },
  { id: 'term', x: 490, y: 244, w: 70, label: 'Shell', sub: '⌘K', d: 'Interactive command interpreter with history, tab completion, system routing and easter eggs.' },
]
const EDGES: [string, string][] = [
  ['build', 'cdn'],
  ['cdn', 'shell'],
  ['shell', 'systems'],
  ['shell', 'canvas'],
  ['shell', 'bus'],
  ['bus', 'radar'],
  ['bus', 'xray'],
  ['bus', 'term'],
  ['systems', 'bus'],
]

const ADRS = [
  { id: 'ADR-001', t: 'Static React 19 + Vite 8, zero meta-framework', why: 'A portfolio has no server-side secrets or per-request SSR data. Static delivery = global edge speed, zero attack surface, zero infrastructure drift.' },
  { id: 'ADR-002', t: 'Zero UI kits, zero 3D/ML/audio libraries', why: 'Every shader, neural network layer, Bayesian sampler, oscillator and micro-interaction is hand-written in TypeScript/GLSL. Proof I engineer from first principles instead of gluing npm packages.' },
  { id: 'ADR-003', t: 'Command Deck bay architecture with lazy chunks', why: 'Mounting nine live simulations simultaneously would waste GPU and create scroll fatigue. Single-Bay mode keeps 60fps locked while still offering a 1-click Expand All stack.' },
  { id: 'ADR-004', t: 'Raw WebGL2 SDF raymarching with Canvas2D fallback', why: 'Gives the hero an un-copyable 3D forged-carbon focal point in ~5 KB of GLSL without shipping 600 KB of Three.js — while falling back cleanly to 3D-projected Canvas2D when WebGL2 is absent.' },
  { id: 'ADR-005', t: 'On-device telemetry & opt-in procedural audio', why: 'Lead Radar proves behavioral intent modeling with zero network calls. Web Audio stays muted until armed so the visitor owns both privacy and sound.' },
  { id: 'ADR-006', t: 'Token-driven multi-skin system (Carbon · CAD · Overclock)', why: 'X-Ray, CAD Blueprint, and Thermal Overclock transform the entire interface through CSS custom properties and one root class toggle — zero layout thrash.' },
]

function useFps() {
  const [fps, setFps] = useState(0)
  useEffect(() => {
    let frames = 0
    let last = performance.now()
    let raf = 0
    const loop = (now: number) => {
      frames++
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return fps
}

function usePerf() {
  const [p, setP] = useState({ dcl: 0, load: 0, jsBytes: 0, jsFiles: 0, cached: false, dom: 0, heap: 0 })
  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      const js = res.filter((r) => /\.js(\?|$)/.test(r.name))
      const jsBytes = js.reduce((a, r) => a + (r.transferSize || 0), 0)
      const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
      setP({
        dcl: nav ? nav.domContentLoadedEventEnd : 0,
        load: nav ? nav.loadEventEnd : 0,
        jsBytes,
        jsFiles: js.length,
        cached: js.length > 0 && jsBytes === 0,
        dom: document.getElementsByTagName('*').length,
        heap: mem ? mem.usedJSHeapSize : 0,
      })
    }
    read()
    const id = window.setInterval(read, 2000)
    return () => clearInterval(id)
  }, [])
  return p
}

export default function ThisSite() {
  const fps = useFps()
  const perf = usePerf()
  const bus = useStore(leads, (s) => s.busCount)
  const [hover, setHover] = useState('systems')
  const node = NODES.find((n) => n.id === hover)!
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))
  const built = new Date(__BUILD_TIME__)

  return (
    <div className="site">
      <div className="metrics metrics--4">
        <Metric label="Frame rate" value={`${fps} fps`} tone={fps >= 50 ? 'good' : fps >= 30 ? 'warn' : 'bad'} sub="measured now" />
        <Metric label="DOM ready" value={perf.dcl ? `${num(perf.dcl)} ms` : '—'} sub={perf.load ? `fully loaded ${num(perf.load)} ms` : 'this visit'} />
        <Metric
          label="Shipped JS"
          value={BUILD ? bytes(BUILD.jsGz) : 'dev build'}
          sub={BUILD ? `gzipped · ${BUILD.chunks} chunks · css ${bytes(BUILD.cssGz)}` : 'measured at build time'}
        />
        <Metric
          label="Chunks loaded"
          value={BUILD ? `${Math.min(perf.jsFiles, BUILD.chunks)}/${BUILD.chunks}` : `${perf.jsFiles}`}
          sub={perf.cached ? 'served from cache' : perf.jsBytes ? `${bytes(perf.jsBytes)} transferred` : 'lazy on bay mount'}
        />
        <Metric label="DOM nodes" value={num(perf.dom)} />
        <Metric label="Bus events" value={num(bus)} sub="since you arrived" />
        <Metric label="JS heap" value={perf.heap ? `${(perf.heap / 1048576).toFixed(1)} MB` : 'n/a'} sub={perf.heap ? 'live' : 'chromium only'} />
        <Metric label="Build" value={__COMMIT__} sub={isNaN(built.getTime()) ? '' : built.toISOString().slice(0, 10)} />
      </div>

      <div className="site__grid">
        <div className="panel">
          <div className="panel__k">Architecture · hover a component</div>
          <div className="arch__scroll">
            <svg viewBox="0 0 580 290" className="arch" role="img" aria-label="Architecture diagram of this website">
              <defs>
                <marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L8,4 L0,8 z" className="arch__arrow" />
                </marker>
              </defs>
              {EDGES.map(([a, b]) => {
                const A = byId[a]
                const B = byId[b]
                const ax = A.x + A.w / 2
                const ay = A.y + 22
                const bx = B.x + B.w / 2
                const by = B.y + 22
                const active = hover === a || hover === b
                const dx = bx - ax
                const p = Math.abs(dx) > 40 ? `M${A.x + A.w},${ay} C${A.x + A.w + 30},${ay} ${B.x - 30},${by} ${B.x},${by}` : `M${ax},${A.y + 44} L${bx},${B.y}`
                return <path key={`${a}-${b}`} d={p} className={`arch__edge ${active ? 'is-on' : ''}`} markerEnd="url(#arr)" />
              })}
              {NODES.map((n) => (
                <g
                  key={n.id}
                  className={`arch__node ${hover === n.id ? 'is-on' : ''}`}
                  onPointerEnter={() => setHover(n.id)}
                  onFocus={() => setHover(n.id)}
                  tabIndex={0}
                >
                  <rect x={n.x} y={n.y} width={n.w} height={44} rx={3} />
                  <text x={n.x + 10} y={n.y + 19} className="arch__label">
                    {n.label}
                  </text>
                  <text x={n.x + 10} y={n.y + 34} className="arch__sub">
                    {n.sub}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <p className="arch__desc">
            <b>{node.label}.</b> {node.d}
          </p>
        </div>

        <div className="panel">
          <div className="panel__k">Architecture decision records</div>
          <div className="adrs">
            {ADRS.map((a, i) => (
              <details key={a.id} open={i === 0}>
                <summary>
                  <span className="adrs__id">{a.id}</span>
                  <span className="adrs__t">{a.t}</span>
                  <span className="adrs__s">accepted</span>
                </summary>
                <p>{a.why}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <div className="demo__foot">
        <span>every number on this panel is measured, not typed</span>
        <span>neon-carbon · commit {__COMMIT__}</span>
      </div>
    </div>
  )
}
