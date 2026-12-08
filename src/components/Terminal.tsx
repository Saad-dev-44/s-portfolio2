import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ACHIEVEMENTS, achievements, unlock } from '../lib/achievements'
import { ui, useStore, focusSystem } from '../lib/store'
import { leads, computeScore, stageOf, insight, track } from '../lib/leads'
import { profile, thesis } from '../content/profile'
import { toast } from './toast'
import { scrollToId } from '../lib/scroll'
import { sfx, toggleAudio, audioState } from '../lib/audio'
import { triggerCutIn } from './CutIn'

type Line = { kind: 'in' | 'out' | 'err' | 'sys' | 'acc'; text: string }

const SECTIONS: Record<string, string> = {
  home: 'hero',
  hero: 'hero',
  thesis: 'thesis',
  rule: 'thesis',
  work: 'work',
  deck: 'work',
  workshop: 'work',
  proof: 'work',
  arsenal: 'arsenal',
  skills: 'arsenal',
  mastery: 'mastery',
  dossier: 'mastery',
  certificate: 'mastery',
  process: 'process',
  offers: 'offers',
  pricing: 'offers',
  contact: 'contact',
}

const SYSTEMS: [string, string, string, string][] = [
  ['sys-00', 'zellige', 'sys-zellige', 'Zellige Engine — Hankin geometry, live in WebGL2'],
  ['sys-01', 'funnel', 'sys-funnel', 'Funnel Engine — revenue model with live particle flow'],
  ['sys-02', 'loadlab', 'sys-loadlab', 'Load Lab — distributed chaos system you can break'],
  ['sys-03', 'splitmind', 'sys-splitmind', 'Split Mind — Bayesian A/B experimentation engine'],
  ['sys-04', 'copyforge', 'sys-copyforge', 'Copy Forge — conversion headline scoring engine'],
  ['sys-05', 'leadradar', 'sys-leadradar', 'Lead Radar — behavioral engine scoring you live'],
  ['sys-06', 'thissite', 'sys-thissite', 'This Site — live telemetry, topology & ADRs'],
  ['sys-07', 'datariver', 'sys-datariver', 'Data River — Kafka partitions, HyperLogLog & Count-Min'],
  ['sys-08', 'signalnet', 'sys-signalnet', 'Signal Net — live neural network + Adam backprop lab'],
]

const COMMANDS = [
  'help', 'whoami', 'neofetch', 'ls', 'systems', 'open', 'bay', 'run', 'cd',
  'xray', 'blueprint', 'overclock', 'psychopath', 'sfx', 'score', 'hire',
  'contact', 'stack', 'manifesto', 'cat', 'clear', 'exit', 'sudo', 'date',
  'echo', 'ping', 'history', 'achievements', 'darija',
]

const go = (id: string, sysKey?: string) => {
  if (sysKey) focusSystem(sysKey)
  ui.set({ terminal: false })
  window.setTimeout(() => scrollToId(sysKey && ui.get().systemsView === 'bay' ? 'work' : id), 70)
}

function run(raw: string, history: string[]): Line[] | 'clear' {
  const input = raw.trim()
  if (!input) return []
  const [cmd, ...args] = input.split(/\s+/)
  const arg = args.join(' ').toLowerCase()
  const out = (...t: string[]): Line[] => t.map((text) => ({ kind: 'out', text }))
  const acc = (text: string): Line => ({ kind: 'acc', text })

  switch (cmd.toLowerCase()) {
    case 'help':
      return [
        acc('SAAD.SYS // NEON CARBON MK.IV — COMMANDS'),
        ...out(
          '  whoami              operator dossier',
          '  neofetch            live system spec sheet',
          '  systems             list all 09 live systems',
          '  open <name|sys-0N>  mount & jump to any bay (e.g. open signalnet, open datariver)',
          '  overclock           toggle Thermal Overclock / Psychopath mode (key: P)',
          '  xray                toggle X-Ray persuasion annotations (key: X)',
          '  blueprint           toggle CAD wireframe measurement mode (key: B)',
          '  sfx                 toggle procedural Web Audio synthesizer',
          '  score               inspect your live behavioral lead score',
          '  achievements        medals unlocked this session',
          '  stack               full architecture · data · growth stack',
          '  manifesto           the engineering law',
          '  hire                skip straight to the project brief',
          '  ls · cat · history · ping · date · clear · exit',
        ),
      ]
    case 'whoami':
      return [
        acc(`${profile.name} — ${profile.codename}`),
        ...out(
          `${profile.role} · ${profile.location}`,
          'Architect, engineer and closer in one person. Builds systems that survive failure, then wires them to sell.',
          `Availability: ${profile.availability}`,
        ),
      ]
    case 'neofetch':
      return [
        acc('  ╔══════════════╗   saad@neon-carbon'),
        ...out(
          '  ║  /\\  MK.IV   ║   ─────────────────────────────',
          '  ║ /  \\ CARBON  ║   OS       WebGL2 · React 19 · TS 5.9',
          '  ║ \\  /  VOLT   ║   KERNEL   9 Live Systems (Zero UI Kits)',
          '  ║  \\/  #C8FF00 ║   GPU      SDF-64 Raymarcher + Canvas2D',
          '  ╚══════════════╝   AUDIO    Web Audio Synth (' + (audioState.get().enabled ? 'ARMED' : 'MUTED') + ')',
          '                     ORIGIN   Morocco (MA · GMT+1)',
          `                     BUILD    ${__COMMIT__}`,
        ),
      ]
    case 'darija':
      return [
        acc('MARHBA BIK A KHOYA // NEON CARBON EDITION'),
        ...out(
          '  Hada machi template — kolchi mkhdoum b yed: WebGL2 raymarching, Neural Net live,',
          '  Kafka streaming, Bayesian A/B, w procedural audio synth. 100% itqan.',
          '  Jereb `sudo psychopath` w chouf Thermal Overclock kidayr.',
        ),
      ]
    case 'ls':
      return out(
        'hero/  thesis/  command-deck/  arsenal/  dossier/  process/  offers/  contact/',
        'dossier.spec  → try `cat dossier.spec`',
        'systems/      → try `systems`',
      )
    case 'systems':
      return [
        acc('09 LIVE SYSTEMS — RUNNING IN THIS TAB'),
        ...SYSTEMS.map(([k, , , d]) => ({ kind: 'out' as const, text: `  ${k}   ${d}` })),
      ]
    case 'open':
    case 'bay':
    case 'run':
    case 'cd': {
      if (!arg) return [{ kind: 'err', text: `usage: ${cmd} <section|sys-0N|name>` }]
      const q = arg.toLowerCase().replace(/[\s_-]/g, '')
      const sys = SYSTEMS.find(
        ([k, key, dom, d]) =>
          k === arg ||
          key === q ||
          dom === arg ||
          q === k.replace('-', '') ||
          q === k.replace('sys-0', '') ||
          (q.length > 1 && d.split(' — ')[0].toLowerCase().replace(/\s/g, '').startsWith(q)),
      )
      if (sys) {
        sfx.tick(1.15)
        go(sys[2], sys[1])
        return out(`→ mounting ${sys[0].toUpperCase()} · ${sys[3].split(' — ')[0]}`)
      }
      const sec = SECTIONS[arg.replace(/\/$/, '')]
      if (sec) {
        sfx.tick()
        go(sec)
        return out(`→ routing to #${sec}`)
      }
      return [{ kind: 'err', text: `no such target: ${arg}` }]
    }
    case 'xray': {
      const on = arg === 'on' ? true : arg === 'off' ? false : !ui.get().xray
      ui.set({ xray: on, terminal: false })
      sfx.tick(on ? 1.2 : 0.85)
      if (on) track.flag('xray', 'Turned on X-Ray mode')
      return out(`x-ray ${on ? 'ENGAGED' : 'DISENGAGED'}`)
    }
    case 'blueprint':
    case 'cad': {
      const on = !ui.get().blueprint
      ui.set({ blueprint: on, overclock: on ? false : ui.get().overclock, terminal: false })
      sfx.tick(on ? 1.3 : 0.8)
      if (on) track.flag('blueprint', 'Entered Blueprint CAD mode')
      return out(`cad blueprint ${on ? 'ENGAGED' : 'DISENGAGED'}`)
    }
    case 'overclock':
    case 'psychopath': {
      const on = arg === 'off' ? false : arg === 'on' ? true : !ui.get().overclock
      ui.set({ overclock: on, blueprint: on ? false : ui.get().blueprint, terminal: false })
      sfx.overclock(on)
      if (on) {
        track.flag('overclock', 'Engaged Thermal Overclock')
        unlock('konami')
        toast('THERMAL OVERCLOCK // PSYCHOPATH MODE ENGAGED.', 'accent', 3400)
      }
      return out(`thermal overclock ${on ? 'ENGAGED [142%]' : 'COOLDOWN COMPLETE'}`)
    }
    case 'sfx':
    case 'audio': {
      const on = toggleAudio()
      if (on) unlock('sfx')
      return out(`procedural web audio synth: ${on ? 'ARMED' : 'MUTED'}`)
    }
    case 'score': {
      const s = leads.get()
      const { total, parts } = computeScore(s)
      const st = stageOf(total)
      const ins = insight(s, total)
      return [
        acc(`LEAD SCORE: ${total}/100 — ${st.name.toUpperCase()} (${st.note})`),
        ...out(
          `  engagement   +${parts.engagement}`,
          `  exploration  +${parts.exploration}`,
          `  intent       +${parts.intent}`,
          `  affinity     +${parts.affinity}`,
          `  persona      ${ins.persona}`,
          `  next action  ${ins.action}`,
          '100% local on-device computation. zero trackers.',
        ),
      ]
    }
    case 'stack':
      return out(
        'architecture  distributed design · chaos engineering · APIs · ADRs · queues',
        'engineering   TypeScript · React 19 · Node · PostgreSQL · WebGL2 GLSL · Web Audio',
        'data & ml     Kafka · Spark · ClickHouse/Snowflake · dbt · Iceberg · CDC · sketches · MLP',
        'growth        unit-economic funnels · CRO · Bayesian A/B · telemetry · paid acquisition',
        'sales         conversion copy · offer engineering · pricing anchors · CRM · closing',
      )
    case 'achievements':
    case 'medals': {
      const got = achievements.get().got
      return [
        acc(`MEDALS UNLOCKED: ${got.length}/${ACHIEVEMENTS.length}`),
        ...out(
          ...ACHIEVEMENTS.map((a) =>
            got.includes(a.id) ? `  ◆ ${a.title.padEnd(18)} ${a.desc}` : `  · ${'LOCKED'.padEnd(18)} keep exploring`,
          ),
        ),
      ]
    }
    case 'manifesto':
      return out(thesis.statement.replace(/\*/g, ''))
    case 'cat':
      if (arg.includes('dossier') || arg.includes('cert') || arg.includes('degree')) {
        go('mastery')
        return out('→ opening Verified Dossier. every line jumps to executable proof.')
      }
      if (arg.includes('manifesto')) return out(thesis.statement.replace(/\*/g, ''))
      return [{ kind: 'err', text: `cat: ${arg || '?'}: No such file` }]
    case 'hire':
    case 'contact':
      go('contact')
      track.flag('formStart', 'Initiated hire via terminal')
      return out('→ high-signal decision. routing you to the project brief.')
    case 'sudo':
      if (arg.includes('psycho') || arg.includes('overclock')) {
        ui.set({ overclock: true, blueprint: false, terminal: false })
        sfx.overclock(true)
        track.flag('overclock', 'Engaged Thermal Overclock via sudo')
        unlock('konami')
        triggerCutIn('ROOT LIMITER BYPASSED', 'PSYCHOPATH OVERCLOCK', 'crimson', true)
        toast('SUDO ACCEPTED // THERMAL OVERCLOCK ENGAGED.', 'accent', 3600)
        return out('[sudo] root thermal limiter bypassed.')
      }
      if (arg.includes('blueprint') || arg.includes('cad')) {
        ui.set({ blueprint: true, overclock: false, terminal: false })
        track.flag('blueprint', 'Entered Blueprint CAD mode')
        return out('[sudo] CAD wireframe inspector active.')
      }
      if (arg.includes('hire')) {
        go('contact')
        return out('[sudo] privilege escalated. routing to commission brief.')
      }
      if (arg.startsWith('rm')) return [{ kind: 'err', text: 'nice try. neon-carbon is immutable forged infrastructure.' }]
      return [{ kind: 'err', text: 'permission denied. try `sudo psychopath` or `sudo hire`.' }]
    case 'rm':
      return [{ kind: 'err', text: 'permission denied: immutable forged carbon.' }]
    case 'date':
      return out(new Date().toString())
    case 'echo':
      return out(args.join(' '))
    case 'ping':
      return out('pong — 0.04ms. both nodes reside inside your browser silicon.')
    case 'history':
      return out(...history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`))
    case 'clear':
      return 'clear'
    case 'exit':
    case 'quit':
      ui.set({ terminal: false })
      return []
    default:
      return [{ kind: 'err', text: `command not found: ${cmd}. type \`help\`` }]
  }
}

const WELCOME: Line[] = [
  { kind: 'sys', text: `SAAD.SYS // NEON CARBON MK.IV SHELL · ${new Date().toDateString()}` },
  { kind: 'sys', text: 'type `help`, `neofetch`, `open signalnet`, or `sudo psychopath`. esc to close.' },
]

export function Terminal() {
  const open = useStore(ui, (s) => s.terminal)
  const [lines, setLines] = useState<Line[]>(WELCOME)
  const [value, setValue] = useState('')
  const [hist, setHist] = useState<string[]>([])
  const [hIdx, setHIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      track.flag('terminal', 'Opened the command shell')
      window.setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight })
  }, [lines])

  const submit = () => {
    const res = run(value, hist)
    if (value.trim()) {
      setHist((h) => [...h, value.trim()].slice(-50))
      sfx.tick(1.05)
    }
    setHIdx(-1)
    if (res === 'clear') setLines([])
    else setLines((l) => [...l, { kind: 'in', text: value }, ...res])
    setValue('')
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit()
    else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const i = hIdx < 0 ? hist.length - 1 : Math.max(0, hIdx - 1)
      if (hist[i] !== undefined) {
        setHIdx(i)
        setValue(hist[i])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const i = hIdx < 0 ? -1 : hIdx + 1
      if (i >= hist.length || i < 0) {
        setHIdx(-1)
        setValue('')
      } else {
        setHIdx(i)
        setValue(hist[i])
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const m = COMMANDS.filter((c) => c.startsWith(value.trim()))
      if (m.length === 1) setValue(m[0] + ' ')
      else if (m.length > 1) setLines((l) => [...l, { kind: 'sys', text: m.join('  ') }])
    } else if (e.key === 'Escape') {
      ui.set({ terminal: false })
    }
  }

  if (!open) return null
  return (
    <div className="term-scrim" onPointerDown={(e) => e.target === e.currentTarget && ui.set({ terminal: false })}>
      <div className="term" role="dialog" aria-modal="true" aria-label="Interactive terminal">
        <div className="term__bar">
          <span className="term__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="term__title">saad@neon-carbon: ~</span>
          <button className="term__x" onClick={() => ui.set({ terminal: false })} aria-label="Close terminal">
            ESC
          </button>
        </div>
        <div className="term__body" ref={bodyRef} onClick={() => inputRef.current?.focus()}>
          {lines.map((l, i) => (
            <div key={i} className={`term__line term__line--${l.kind}`}>
              {l.kind === 'in' && <span className="term__ps">❯ </span>}
              {l.text}
            </div>
          ))}
          <div className="term__input">
            <span className="term__ps">❯</span>
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              aria-label="Terminal command"
            />
          </div>
        </div>
        <div className="term__hint">
          <span>QUICK</span>
          {['neofetch', 'open signalnet', 'sudo psychopath', 'sfx', 'darija'].map((c) => (
            <button
              key={c}
              onClick={() => {
                const res = run(c, hist)
                setHist((h) => [...h, c])
                if (res !== 'clear') setLines((l) => [...l, { kind: 'in', text: c }, ...res])
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
