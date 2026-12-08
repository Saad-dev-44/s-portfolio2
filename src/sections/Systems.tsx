import { lazy, Suspense, useEffect, useMemo, useRef, type ComponentType, type LazyExoticComponent } from 'react'
import { Emblem } from '../zellige/ornament'
import { SectionHead } from '../components/SectionHead'
import { X } from '../components/XRay'
import { useInView } from '../lib/hooks'
import { track } from '../lib/leads'
import { usePersona } from '../lib/persona'
import { ui, useStore } from '../lib/store'
import { sfx } from '../lib/audio'

const SignalNet = lazy(() => import('../systems/SignalNet'))
const ZelligeLab = lazy(() => import('../systems/ZelligeLab'))
const FunnelEngine = lazy(() => import('../systems/FunnelEngine'))
const LoadLab = lazy(() => import('../systems/LoadLab'))
const SplitMind = lazy(() => import('../systems/SplitMind'))
const CopyForge = lazy(() => import('../systems/CopyForge'))
const LeadRadar = lazy(() => import('../systems/LeadRadar'))
const ThisSite = lazy(() => import('../systems/ThisSite'))
const DataRiver = lazy(() => import('../systems/DataRiver'))

interface Sys {
  dom: string
  key: string
  code: string
  name: string
  tagline: string
  domains: string[]
  problem: string
  arch: string[]
  proves: string[]
  Demo: LazyExoticComponent<ComponentType>
}

const SYSTEMS: Sys[] = [
  {
    dom: 'sys-signalnet',
    key: 'signalnet',
    code: 'SYS-08',
    name: 'Signal Net',
    tagline: 'A live neural network training in your tab. Click to warp its mind.',
    domains: ['Machine learning', 'Backprop + Adam', 'Canvas'],
    problem:
      'Linear heuristics miss non-linear churn, fraud rings and whale buyer cohorts. Real ML models carve curved boundaries — and you shouldn’t need a black box to see how.',
    arch: [
      'Pure TypeScript 2-hidden-layer MLP with analytical backpropagation, Adam optimizer and L2 decay',
      'Continuous 56×56 probability heatmap with luminous p = 0.50 decision contour + live hover inference',
      'Click anywhere on the plane to inject new convert/churn samples and watch weights & synapses adapt live',
    ],
    proves: ['I implement ML math from scratch, not just API wrappers', 'I make complex models inspectable for operators'],
    Demo: SignalNet,
  },
  {
    dom: 'sys-datariver',
    key: 'datariver',
    code: 'SYS-07',
    name: 'Data River',
    tagline: 'A partitioned streaming pipeline you are allowed to drown.',
    domains: ['Big data', 'Kafka streaming', 'Sketches'],
    problem:
      'At scale, “just count it” fails. A viral shop melts one partition, a crashed consumer double-counts revenue — and leadership still demands real-time numbers.',
    arch: [
      'Partitioned event log + consumer group: range assignment, offset commits, stop-the-world rebalances, hot-key skew',
      'At-least-once vs exactly-once: crashed offsets replay into double-counted revenue unless transactions are enabled',
      'Real HyperLogLog (4 KB) and Count-Min sketch (32 KB) run on every event and verify live against exact counts',
    ],
    proves: ['I architect data platforms that stay correct under failure', 'I know when probabilistic sketches beat brute force'],
    Demo: DataRiver,
  },
  {
    dom: 'sys-loadlab',
    key: 'loadlab',
    code: 'SYS-02',
    name: 'Load Lab',
    tagline: 'A distributed cluster you are allowed to sabotage.',
    domains: ['Architecture', 'Queueing theory', 'Chaos'],
    problem:
      'Launch day is where slide-deck architecture breaks. Traffic triples, an app node dies silently, the DB saturates — and revenue evaporates.',
    arch: [
      'Discrete-time M/M/1 queueing simulation: per-node queues, finite capacity, overflow drops',
      'Live p50 / p99 tail-latency derivation with health-check detection lag and provisioning delay',
      'Click any live server node to kill it mid-traffic and watch autoscaling & error rates respond',
    ],
    proves: ['I design for failure modes before launch day', 'I tie infrastructure decisions directly to cost and uptime'],
    Demo: LoadLab,
  },
  {
    dom: 'sys-zellige',
    key: 'zellige',
    code: 'SYS-00',
    name: 'Zellige Engine',
    tagline: 'One geometric law. Moroccan craft rendered in raw WebGL2.',
    domains: ['WebGL2 geometry', 'Hankin tiling', 'Shaders'],
    problem:
      'Extraordinary systems don’t come from piling on complexity — they emerge from one rule enforced relentlessly. Seven centuries of Fès zellige prove it.',
    arch: [
      'Hankin’s polygons-in-contact method across six tilings, triangulated on CPU in milliseconds',
      'Custom Neon Carbon glaze palette alongside classic Fès, Chefchaouen, Majorelle & Sahara palettes',
      'Raw WebGL2 single-draw-call fragment shader: bevels, glaze tilt, strapwork and dynamic cursor laser',
    ],
    proves: ['I turn mathematics into signature visual identity', 'I go straight to the GPU metal when the product calls for it'],
    Demo: ZelligeLab,
  },
  {
    dom: 'sys-funnel',
    key: 'funnel',
    code: 'SYS-01',
    name: 'Funnel Engine',
    tagline: 'A revenue machine, modeled as deterministic physics.',
    domains: ['Growth', 'Unit economics', 'Canvas'],
    problem:
      'Founders pull random marketing levers while bleeding margin elsewhere. Spend, CPC, landing CVR, close rate and churn compound asymmetrically.',
    arch: [
      'Deterministic cohort model: acquisition inputs → stage conversion → 12-month cumulative P&L',
      'Sensitivity analyzer re-runs the full model per lever and ranks highest-leverage profit deltas',
      'Real-time canvas particle simulation with √-scaled survival flow and deal-close pops',
    ],
    proves: ['I operate in CAC, LTV and payback — not vanity metrics', 'I turn business economics into interactive software'],
    Demo: FunnelEngine,
  },
  {
    dom: 'sys-splitmind',
    key: 'splitmind',
    code: 'SYS-03',
    name: 'Split Mind',
    tagline: 'Bayesian A/B testing built for executive decisions.',
    domains: ['Statistics', 'Experimentation', 'CRO'],
    problem:
      '“p = 0.06” paralyzes a founder. “Variant B has a 94% chance to win with 0.02% expected downside” ships revenue today.',
    arch: [
      'Exact Beta-Binomial posterior density curves rendered continuously in real time',
      'Monte Carlo simulation (Marsaglia–Tsang gamma sampling) for P(B > A), lift CI and expected loss',
      'Minimum-sample guard + live traffic simulator juxtaposed directly against frequentist z-tests',
    ],
    proves: ['I run experiments grounded in real Bayesian math', 'I translate statistical risk into clear executive action'],
    Demo: SplitMind,
  },
  {
    dom: 'sys-copyforge',
    key: 'copyforge',
    code: 'SYS-04',
    name: 'Copy Forge',
    tagline: 'A headline conversion scorer encoded from what sells.',
    domains: ['Copywriting', 'NLP heuristics', 'Sales'],
    problem:
      'Most landing pages open with corporate vaporware (“innovative end-to-end solutions”). Weak copy is the fastest conversion leak to fix.',
    arch: [
      'Tokenizer + weighted lexicons for specificity, power verbs, corporate jargon and hedge words',
      'Syllable-based readability scoring paired with conversion hook-pattern detection',
      'Deterministic rewrite engine outputs concrete, higher-converting headline angles live',
    ],
    proves: ['I write copy that sells and can formalize why it converts', 'I encode domain judgment directly into software'],
    Demo: CopyForge,
  },
  {
    dom: 'sys-leadradar',
    key: 'leadradar',
    code: 'SYS-05',
    name: 'Lead Radar',
    tagline: 'This portfolio has been scoring your buying intent since arrival.',
    domains: ['Sales ops', 'Behavioral telemetry', 'Privacy'],
    problem:
      'Sales teams waste cycles chasing cold traffic while high-intent buyers quietly leave. Behavior already signals readiness.',
    arch: [
      'Unified browser event bus capturing section depth, system interactions, intent & power-user flags',
      'Weighted scoring model + stage state machine + readable next-best-action rules engine',
      '100% local on-device execution — zero network calls, zero third-party cookies, 1-click wipe',
    ],
    proves: ['I build revenue-intelligence pipelines that tell sales who to call', 'I engineer privacy into the architecture itself'],
    Demo: LeadRadar,
  },
  {
    dom: 'sys-thissite',
    key: 'thissite',
    code: 'SYS-06',
    name: 'This Site',
    tagline: 'Live telemetry and architecture review of the page you are reading.',
    domains: ['Architecture', 'Performance', 'ADRs'],
    problem:
      'Anyone claiming “systems architect” should survive a live architectural audit of their own work — with real metrics, not claims.',
    arch: [
      'React 19 + Vite 8 static build; all 9 systems code-split into lazy on-demand Command Deck chunks',
      'Custom Vite build-stats plugin measures gzipped JS/CSS bytes and injects them at compile time',
      'Interactive system topology map + honest Architecture Decision Records (ADRs)',
    ],
    proves: ['I document architectural trade-offs like a staff engineer', 'I measure every performance claim live'],
    Demo: ThisSite,
  },
]

const FOLD: Record<string, number> = {
  signalnet: 10,
  zellige: 8,
  funnel: 6,
  loadlab: 10,
  splitmind: 5,
  copyforge: 7,
  leadradar: 9,
  thissite: 4,
  datariver: 12,
}

function Booting({ code }: { code: string }) {
  return (
    <div className="sysframe__boot">
      <span className="led led--accent led--pulse" /> MOUNTING {code} ENGINE…
    </div>
  )
}

function SystemBlock({ s, i, eager = false }: { s: Sys; i: number; eager?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, '600px 0px', true)
  const shouldMount = eager || near
  const Demo = s.Demo
  return (
    <article id={s.dom} className="sys" data-section={s.dom} data-label={`${s.code} // ${s.name.toUpperCase()}`}>
      <div className="sys__spec">
        <div className="sys__sticky">
          <Emblem n={FOLD[s.key] ?? 8} size={260} className="sys__mark" />
          <div className="sys__code">
            <span className="sys__codek">
              <Emblem n={FOLD[s.key] ?? 8} size={26} variant="tile" />
              {s.code}
            </span>
            <span className="sys__count">
              BAY {String(i + 1).padStart(2, '0')} / {String(SYSTEMS.length).padStart(2, '0')}
            </span>
          </div>
          <h3 className="sys__name">{s.name}</h3>
          <p className="sys__tagline">{s.tagline}</p>
          <div className="sys__tags">
            {s.domains.map((d) => (
              <span key={d} className="tag">
                {d}
              </span>
            ))}
          </div>
          <dl className="sys__dl">
            <dt>THE PROBLEM</dt>
            <dd>{s.problem}</dd>
            <dt>ARCHITECTURE</dt>
            <dd>
              <ul>
                {s.arch.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </dd>
            <dt>WHAT THIS PROVES</dt>
            <dd>
              <ul className="sys__proves">
                {s.proves.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </dd>
          </dl>
        </div>
      </div>
      <div
        className="sys__demo"
        ref={ref}
        onPointerDownCapture={() => track.demo(s.key, s.name)}
        onKeyDownCapture={() => track.demo(s.key, s.name)}
      >
        <div className="sysframe">
          <div className="sysframe__bar">
            <span className="sysframe__id">
              <Emblem n={FOLD[s.key] ?? 8} size={14} />
              {s.code} <i>//</i> {s.name.toUpperCase()}
            </span>
            <span className="sysframe__live">
              <span className="led led--accent led--pulse" /> LIVE EXECUTION
            </span>
          </div>
          <div className="sysframe__body">
            {shouldMount ? (
              <Suspense fallback={<Booting code={s.code} />}>
                <Demo />
              </Suspense>
            ) : (
              <Booting code={s.code} />
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export function Systems() {
  const persona = usePersona()
  const activeKey = useStore(ui, (s) => s.activeSystem)
  const viewMode = useStore(ui, (s) => s.systemsView)

  const list = useMemo(
    () => [...SYSTEMS].sort((a, b) => persona.order.indexOf(a.key as never) - persona.order.indexOf(b.key as never)),
    [persona],
  )

  const activeIdx = Math.max(
    0,
    list.findIndex((s) => s.key === activeKey),
  )
  const activeSys = list[activeIdx] ?? list[0]

  const selectBay = (key: string) => {
    ui.set({ activeSystem: key })
    sfx.tick(1.08)
  }

  const stepBay = (dir: -1 | 1) => {
    const next = list[(activeIdx + dir + list.length) % list.length]
    selectBay(next.key)
  }

  // Keyboard shortcuts 1–9 when in Bay mode (not typing in inputs)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ui.get().systemsView !== 'bay' || ui.get().terminal) return
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (n >= 1 && n <= list.length) {
        selectBay(list[n - 1].key)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [list])

  return (
    <section id="work" className="section systems" data-section="work" data-label="02 // COMMAND DECK">
      <div className="wrap">
        <SectionHead
          n="02"
          ar="الورشة"
          fold={12}
          kicker="The Command Deck"
          title={
            <>
              Nine live systems.
              <br />
              <em>Zero screenshots.</em>
            </>
          }
          aside={
            <X
              title="Proof > testimonials"
              note="No fake client logos, no borrowed quotes. Interactive working software generates self-verified authority — the highest-converting proof in existence."
              place="bl"
            >
              <p>
                Real engines running live inside your browser{persona.id !== 'any' ? `, ranked for ${persona.short}` : ''}. Switch
                bays instantly with keys <kbd>1</kbd>–<kbd>9</kbd>, or expand all nine simultaneously.{' '}
                <strong>Break everything.</strong>
              </p>
            </X>
          }
        />

        <div className="deck__bar" data-rv>
          <div className="deck__meta">
            <span className="led led--accent led--pulse" />
            <span>
              ACTIVE BAY: <b>{activeSys.code} · {activeSys.name.toUpperCase()}</b>
            </span>
          </div>
          <div className="deck__controls">
            {viewMode === 'bay' && (
              <div className="deck__step">
                <button className="btn btn--sm btn--ghost" onClick={() => stepBay(-1)} aria-label="Previous system bay">
                  ← PREV
                </button>
                <span className="deck__idx">
                  {String(activeIdx + 1).padStart(2, '0')} / 09
                </span>
                <button className="btn btn--sm btn--ghost" onClick={() => stepBay(1)} aria-label="Next system bay">
                  NEXT →
                </button>
              </div>
            )}
            <div className="deck__mode" role="group" aria-label="Systems layout mode">
              <button
                className={viewMode === 'bay' ? 'is-on' : ''}
                onClick={() => {
                  ui.set({ systemsView: 'bay' })
                  sfx.tick()
                }}
              >
                COMMAND BAY
              </button>
              <button
                className={viewMode === 'stack' ? 'is-on' : ''}
                onClick={() => {
                  ui.set({ systemsView: 'stack' })
                  sfx.tick()
                }}
              >
                EXPAND ALL 9
              </button>
            </div>
          </div>
        </div>

        {/* Tactical 9-System Selector Rail */}
        <nav className="deck__rail" aria-label="Nine live systems selector" data-rv>
          {list.map((s, i) => {
            const on = viewMode === 'bay' && s.key === activeSys.key
            return (
              <button
                key={s.code}
                className={`deck__tab ${on ? 'is-on' : ''}`}
                onClick={() => {
                  if (viewMode === 'bay') {
                    selectBay(s.key)
                  } else {
                    const el = document.getElementById(s.dom)
                    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    sfx.tick()
                  }
                }}
                aria-pressed={on}
                data-cursor="mount bay"
              >
                <div className="deck__tab-top">
                  <span className="deck__tab-num">[{i + 1}]</span>
                  <span className="deck__tab-code">{s.code}</span>
                  <span className={`led ${on ? 'led--accent led--pulse' : ''}`} />
                </div>
                <strong className="deck__tab-name">{s.name}</strong>
                <span className="deck__tab-dom">{s.domains[0]}</span>
              </button>
            )
          })}
        </nav>

        {/* Active System Bay OR Full Stack */}
        {viewMode === 'bay' ? (
          <div className="systems__bay" key={activeSys.key}>
            <SystemBlock s={activeSys} i={activeIdx} eager />
          </div>
        ) : (
          <div className="systems__list">
            {list.map((s, i) => (
              <SystemBlock key={s.code} s={s} i={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
