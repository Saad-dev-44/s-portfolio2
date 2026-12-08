import { useMemo, useState } from 'react'
import { skills } from '../content/profile'
import { SectionHead } from '../components/SectionHead'
import { X } from '../components/XRay'
import { hankin, pathOf } from '../zellige/ornament'
import { focusSystem, ui } from '../lib/store'
import { scrollToId } from '../lib/scroll'
import { sfx } from '../lib/audio'

const GROUPS = {
  arch: { label: 'Architecture', cls: 'g-arch' },
  eng: { label: 'Engineering', cls: 'g-eng' },
  growth: { label: 'Growth', cls: 'g-growth' },
  sales: { label: 'Sales', cls: 'g-sales' },
  data: { label: 'Data & ML', cls: 'g-data' },
} as const
type G = keyof typeof GROUPS

const FOLDS: Record<G, number> = { arch: 8, eng: 6, growth: 5, sales: 4, data: 12 }
const NODE = Object.fromEntries(
  (Object.keys(FOLDS) as G[]).map((g) => [g, pathOf(hankin(FOLDS[g], 8.5).star)]),
) as Record<G, string>
const ROSE = Object.fromEntries(
  (Object.keys(FOLDS) as G[]).map((g) => {
    const h = hankin(FOLDS[g], g === 'data' ? 150 : 132)
    return [g, `${pathOf(h.V)}${pathOf(h.star)}`]
  }),
) as Record<G, string>

const W = 1000
const H = 780
const CORE_IN = 118
const CORE_OUT = 214
const ANCHORS: Record<G, [number, number]> = { arch: [200, 165], eng: [200, 615], growth: [800, 165], sales: [800, 615], data: [500, 390] }

function layout() {
  const anchors = ANCHORS
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const nodes = skills.nodes.map((n) => {
    const [ax, ay] = anchors[n.group as G]
    return { ...n, x: ax + (rnd() - 0.5) * 160, y: ay + (rnd() - 0.5) * 120, vx: 0, vy: 0 }
  })
  const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i]))
  for (let it = 0; it < 360; it++) {
    const alpha = 1 - it / 360
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]
        const b = nodes[j]
        let dx = a.x - b.x
        let dy = a.y - b.y
        const d2 = dx * dx + dy * dy || 0.01
        const f = (6400 / d2) * alpha
        const d = Math.sqrt(d2)
        dx /= d
        dy /= d
        a.vx += dx * f
        a.vy += dy * f
        b.vx -= dx * f
        b.vy -= dy * f
      }
    }
    for (const [s, t] of skills.links) {
      const a = nodes[idx[s]]
      const b = nodes[idx[t]]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.sqrt(dx * dx + dy * dy) || 1
      const f = (d - 120) * 0.012 * alpha
      a.vx += (dx / d) * f
      a.vy += (dy / d) * f
      b.vx -= (dx / d) * f
      b.vy -= (dy / d) * f
    }
    for (const n of nodes) {
      const [ax, ay] = anchors[n.group as G]
      n.vx += (ax - n.x) * 0.012 * alpha
      n.vy += (ay - n.y) * 0.012 * alpha
      n.x += n.vx
      n.y += n.vy
      n.vx *= 0.55
      n.vy *= 0.55
      n.x = Math.max(70, Math.min(W - 70, n.x))
      n.y = Math.max(40, Math.min(H - 40, n.y))
      const cx = n.x - W / 2
      const cy = n.y - H / 2
      const r = Math.hypot(cx, cy) || 1
      const lim = n.group === 'data' ? CORE_IN : CORE_OUT
      if (n.group === 'data' ? r > lim : r < lim) {
        const k = it > 300 ? 1 : 0.35
        const to = r + (lim - r) * k
        n.x = W / 2 + (cx / r) * to
        n.y = H / 2 + (cy / r) * to
      }
    }
  }
  return { nodes, idx }
}

export function Arsenal() {
  const { nodes, idx } = useMemo(layout, [])
  const [active, setActive] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | G>('all')

  const neighbors = useMemo(() => {
    const m: Record<string, Set<string>> = {}
    for (const [a, b] of skills.links) {
      ;(m[a] ??= new Set()).add(b)
      ;(m[b] ??= new Set()).add(a)
    }
    return m
  }, [])

  const focus = active ? nodes[idx[active]] : null
  const isLit = (id: string) => {
    const n = nodes[idx[id]]
    if (active) return id === active || neighbors[active]?.has(id)
    if (filter !== 'all') return n.group === filter
    return true
  }

  const jumpProof = (proofKey: string) => {
    sfx.tick(1.15)
    focusSystem(proofKey)
    scrollToId(ui.get().systemsView === 'bay' ? 'work' : `sys-${proofKey}`)
  }

  return (
    <section id="arsenal" className="section arsenal" data-section="arsenal" data-label="03 // ARSENAL GRAPH">
      <div className="wrap">
        <SectionHead
          n="03"
          ar="العُدّة"
          fold={6}
          kicker="The Arsenal"
          title={
            <>
              Not a list of logos.
              <br />
              <em>A wired nervous system.</em>
            </>
          }
          sub="Five disciplines with Data & ML at the core. Every node is wired across domains — knowing how a Kafka partition skew impacts conversion, or how a headline reshapes backend load, is the unfair advantage. Filter a cluster or inspect any node."
        />

        <div className="arsenal__filters" role="group" aria-label="Filter skill disciplines" data-rv>
          <button
            className={`chip ${filter === 'all' ? 'is-on' : ''}`}
            onClick={() => {
              setFilter('all')
              sfx.micro()
            }}
          >
            ALL ({skills.nodes.length})
          </button>
          {(Object.keys(GROUPS) as G[]).map((g) => (
            <button
              key={g}
              className={`chip ${GROUPS[g].cls} ${filter === g ? 'is-on' : ''}`}
              onClick={() => {
                setFilter(filter === g ? 'all' : g)
                sfx.micro()
              }}
            >
              {GROUPS[g].label}
            </button>
          ))}
        </div>

        <X
          title="Show topology, not buzzwords"
          note="A badge grid claims familiarity. A connected cross-discipline graph proves systemic judgment — and nodes link straight into live proof engines."
          place="tr"
        >
          <div className="graph" data-rv>
            <div className="graph__scroll">
              <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Interactive skill graph: data and ML core wired to architecture, engineering, growth and sales">
                <g className="graph__quad">
                  <line x1={W / 2} x2={W / 2} y1={20} y2={H / 2 - 178} />
                  <line x1={W / 2} x2={W / 2} y1={H / 2 + 178} y2={H - 20} />
                  <line x1={20} x2={W / 2 - 178} y1={H / 2} y2={H / 2} />
                  <line x1={W / 2 + 178} x2={W - 20} y1={H / 2} y2={H / 2} />
                  <circle cx={W / 2} cy={H / 2} r={170} />
                  <text x={W / 2} y={H / 2 - 150} textAnchor="middle">
                    E // DATA &amp; ML — THE CORE
                  </text>
                  <text x={30} y={34}>A // ARCHITECTURE</text>
                  <text x={30} y={H - 22}>B // ENGINEERING</text>
                  <text x={W - 30} y={34} textAnchor="end">C // GROWTH</text>
                  <text x={W - 30} y={H - 22} textAnchor="end">D // SALES</text>
                </g>
                {(Object.keys(FOLDS) as G[]).map((g) => {
                  const at = ANCHORS[g]
                  return <path key={g} className={`graph__rose ${GROUPS[g].cls}`} d={ROSE[g]} transform={`translate(${at[0]},${at[1]})`} />
                })}
                {skills.links.map(([a, b]) => {
                  const A = nodes[idx[a]]
                  const B = nodes[idx[b]]
                  const on = active
                    ? a === active || b === active
                    : filter !== 'all' && (A.group === filter || B.group === filter)
                  const dim = (active && !on) || (!active && filter !== 'all' && !on)
                  const cross = A.group !== B.group
                  return (
                    <line
                      key={`${a}-${b}`}
                      x1={A.x}
                      y1={A.y}
                      x2={B.x}
                      y2={B.y}
                      className={`graph__edge ${on ? 'is-on' : ''} ${dim ? 'is-dim' : ''} ${cross ? 'is-cross' : ''}`}
                    />
                  )
                })}
                {nodes.map((n) => (
                  <g
                    key={n.id}
                    className={`graph__node ${GROUPS[n.group as G].cls} ${active === n.id ? 'is-on' : ''} ${isLit(n.id) ? '' : 'is-dim'}`}
                    transform={`translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`}
                    onPointerEnter={() => setActive(n.id)}
                    onPointerLeave={() => setActive(null)}
                    onClick={() => {
                      if (n.proof) jumpProof(n.proof)
                    }}
                    onFocus={() => setActive(n.id)}
                    onBlur={() => setActive(null)}
                    tabIndex={0}
                    data-cursor={n.proof ? 'open proof' : 'trace'}
                  >
                    <path className="graph__star" d={NODE[n.group as G]} />
                    <text y={-14} textAnchor="middle">
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="graph__info">
              {focus ? (
                <>
                  <div className="graph__info-top">
                    <span className={`graph__g ${GROUPS[focus.group as G].cls}`}>{GROUPS[focus.group as G].label}</span>
                    <b>{focus.label}</b>
                    {focus.proof && (
                      <button className="graph__jump" onClick={() => jumpProof(focus.proof!)}>
                        OPEN LIVE PROOF ↗
                      </button>
                    )}
                  </div>
                  <p>{focus.note}</p>
                  <span className="graph__links">
                    WIRED TO: {[...(neighbors[focus.id] ?? [])].map((id) => nodes[idx[id]].label).join(' · ')}
                  </span>
                </>
              ) : (
                <>
                  <span className="graph__g">
                    {skills.nodes.length} NODES · {skills.links.length} SYNAPSES
                  </span>
                  <b>Hover any skill to trace cross-discipline leverage. Click proven nodes to mount their live bay.</b>
                  <p>
                    Dashed edges cross disciplines ({skills.links.filter(([a, b]) => nodes[idx[a]].group !== nodes[idx[b]].group).length}{' '}
                    cross-links) — that intersection is where asymmetric business outcomes live.
                  </p>
                </>
              )}
            </div>
          </div>
        </X>
      </div>
    </section>
  )
}
