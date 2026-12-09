import { useSyncExternalStore } from 'react'
import type { CurrencyCode } from '../data/portfolio'

export type FinishId = 'obsidian' | 'neon' | 'titanium'
export type LabId = 'stream' | 'cluster' | 'neural' | 'bayesian'

export interface Store<T> {
  get: () => T
  set: (patch: Partial<T> | ((s: T) => Partial<T>)) => void
  subscribe: (fn: () => void) => () => void
}

export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial
  const subs = new Set<() => void>()
  return {
    get: () => state,
    set: (patch) => {
      const next = typeof patch === 'function' ? patch(state) : patch
      state = { ...state, ...next }
      subs.forEach((fn) => fn())
    },
    subscribe: (fn) => {
      subs.add(fn)
      return () => subs.delete(fn)
    },
  }
}

export function useStore<T extends object, S>(store: Store<T>, selector: (s: T) => S): S {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()), () => selector(store.get()))
}

function loadFinish(): FinishId {
  try {
    const v = localStorage.getItem('sb.sky') as FinishId | null
    if (v === 'obsidian' || v === 'neon' || v === 'titanium') return v
  } catch {
    /* ignore */
  }
  return 'obsidian'
}

export type DistrictId = 'labs' | 'stack' | 'vault' | 'lighthouse' | 'minaret' | 'river'

export interface WhisperNote {
  id: number
  tag: string
  text: string
}

export interface SfxBurst {
  id: number
  jp: string
  en: string
  tone: 'acid' | 'blood' | 'cyan'
  x: number // viewport % 15..85
  y: number // viewport % 18..82
  rot: number
}

export interface AppState {
  finish: FinishId
  sound: boolean
  paletteOpen: boolean
  inspector: boolean
  salesXray: boolean
  heroChaos: boolean
  stackExploded: boolean
  orbitMode: boolean
  orbitDistrict: DistrictId
  overdrive: boolean
  psycho: boolean
  killCount: number
  activeSection: string
  heroPillar: 0 | 1 | 2
  activeLab: LabId
  currency: CurrencyCode
  selectedCommission: string | null
  toast: { id: number; text: string } | null
  whisper: WhisperNote
  sfxBursts: SfxBurst[]
  // Privacy-first local session telemetry
  startedAt: number
  elapsedSec: number
  maxScrollPct: number
  interactions: number
  labsExplored: LabId[]
  commissionsChecked: number
  chaosTriggered: number
}

const INITIAL_WHISPER: WhisperNote = {
  id: 0,
  tag: 'PSYCHO LIVE',
  text: 'Press P to trigger Total Eclipse Psycho Mode, O to hijack the 3D camera, or flip “3 Freelancers & A Prayer” to watch your Friday burn.',
}

export const appStore = createStore<AppState>({
  finish: loadFinish(),
  sound: false,
  paletteOpen: false,
  inspector: false,
  salesXray: false,
  heroChaos: false,
  stackExploded: true,
  orbitMode: false,
  orbitDistrict: 'minaret',
  overdrive: false,
  psycho: false,
  killCount: 0,
  activeSection: 'hero',
  heroPillar: 0,
  activeLab: 'stream',
  currency: 'USD',
  selectedCommission: null,
  toast: null,
  whisper: INITIAL_WHISPER,
  sfxBursts: [],
  startedAt: typeof performance !== 'undefined' ? performance.now() : 0,
  elapsedSec: 0,
  maxScrollPct: 0,
  interactions: 0,
  labsExplored: ['stream'],
  commissionsChecked: 0,
  chaosTriggered: 0,
})

let toastSeq = 0
let toastTimer = 0
let whisperSeq = 1
let sfxSeq = 0

export function spawnSfx(
  jp: string,
  en: string,
  tone: 'acid' | 'blood' | 'cyan' = 'acid',
  x?: number,
  y?: number,
) {
  const id = ++sfxSeq
  const px = x ?? 26 + ((id * 37) % 48)
  const py = y ?? 24 + ((id * 29) % 46)
  const rot = ((id % 2 === 0 ? 1 : -1) * (6 + ((id * 5) % 11)))
  const burst: SfxBurst = { id, jp, en, tone, x: px, y: py, rot }
  appStore.set((s) => ({ sfxBursts: [...s.sfxBursts.slice(-4), burst] }))
  window.setTimeout(() => {
    appStore.set((s) => ({ sfxBursts: s.sfxBursts.filter((b) => b.id !== id) }))
  }, 780)
}

const EXECUTION_COMBOS: [string, string, 'blood' | 'acid' | 'cyan'][] = [
  ['処刑!!', 'BLOAT EXECUTED', 'blood'],
  ['無慈悲!!', 'ZERO MERCY · 28MS', 'acid'],
  ['暴走!!', 'BERSERK THROUGHPUT', 'blood'],
  ['完殺!!', 'AGENCY ANNIHILATED', 'cyan'],
  ['神速!!', 'GODSPEED P99', 'acid'],
]

export function recordSkyExecution(px: number, py: number) {
  const nextKill = appStore.get().killCount + 1
  appStore.set((s) => ({ killCount: nextKill, interactions: s.interactions + 1 }))
  const [jp, en, tone] = EXECUTION_COMBOS[(nextKill - 1) % EXECUTION_COMBOS.length]
  spawnSfx(jp, `${en} ×${nextKill}`, tone, px, py)
  if (nextKill === 3) {
    sayWhisper('BLOODLUST ×3', 'Three shockwaves deep. You like breaking things too — we are going to get along dangerously well.')
  } else if (nextKill === 7) {
    sayWhisper('RAMPAGE ×7', 'Seven hits. Press P already — let me show you what Total Eclipse Psycho Mode looks like.')
  }
}

export function notify(text: string, ms = 2900) {
  const id = ++toastSeq
  appStore.set({ toast: { id, text } })
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    if (appStore.get().toast?.id === id) appStore.set({ toast: null })
  }, ms)
}

export function sayWhisper(tag: string, text: string) {
  const id = ++whisperSeq
  appStore.set({ whisper: { id, tag, text } })
}

export function togglePsycho(force?: boolean) {
  const next = typeof force === 'boolean' ? force : !appStore.get().psycho
  appStore.set((s) => ({ psycho: next, interactions: s.interactions + 1 }))
  document.documentElement.toggleAttribute('data-psycho', next)
  if (next) {
    spawnSfx('狂気解放!!', 'TOTAL ECLIPSE // PSYCHO', 'blood', 50, 30)
    notify('☠ PSYCHO ECLIPSE UNLEASHED — Black Sun · SEELE Monoliths · Zero Mercy')
    sayWhisper(
      '☠ PSYCHO 1000%',
      'Polite portfolio mask off. Look at the sun: Total Eclipse. Four SEELE monoliths armed. I build category-killing weapons, not brochures.',
    )
  } else {
    spawnSfx('封印', 'CIVILIAN MASK ON', 'acid', 50, 30)
    notify('Civilian disguise restored (mostly)')
    sayWhisper('MASK BACK ON', 'Back to boardroom-safe sunset — though we both know what’s hiding underneath now.')
  }
  return next
}

export function toggleOrbitMode(force?: boolean) {
  const next = typeof force === 'boolean' ? force : !appStore.get().orbitMode
  appStore.set((s) => ({ orbitMode: next, interactions: s.interactions + 1 }))
  document.body.classList.toggle('is-orbit-mode', next)
  if (next) {
    spawnSfx('解放!!', '3D FREE ORBIT', 'cyan', 50, 26)
    notify('3D Island Director Mode — Drag to orbit · Scroll to zoom · Click any district')
    sayWhisper('3D DIRECTOR', 'Dossier curtains parted. Spin the Casablanca server-island 360° or click any district marker.')
  } else {
    spawnSfx('復帰!', 'DOSSIER LOCKED', 'acid', 50, 26)
    notify('Returned to Dossier Scroll')
    sayWhisper('NARRATOR', 'Back on rails. Scroll to fly the camera through all six episodes.')
  }
  return next
}

export function focusDistrict(district: DistrictId) {
  appStore.set((s) => ({ orbitDistrict: district, interactions: s.interactions + 1 }))
  const notes: Record<DistrictId, [string, string, string]> = {
    minaret: ['本部!', 'CASABLANCA HQ', 'Casablanca 33.57°N — same winter clock as London, 1h from Paris, zero Silicon Valley burn rate.'],
    river: ['奔流!', 'DATA WATERFALLS', 'Dual cyan streams carrying partitioned event traffic. Un-tuned stacks spill 24% of this over the cliff.'],
    labs: ['実弾!', 'LIVE FIRE SKYLINE', 'Every lit window is an isolated worker replica with circuit-breakers and sub-40ms p99 budgets.'],
    stack: ['四層!', '4-SLAB TOWER', 'Edge → Streaming → ML Intent → Checkout Copy: engineered by one principal brain with zero handoffs.'],
    vault: ['金庫!', 'REVENUE VAULT', 'Fixed-scope commissions priced against measurable ARR lift — zero hourly agency padding.'],
    lighthouse: ['灯台!', 'DEAL BEACON', 'Direct principal line. Configure a 30-second brief and get concrete architecture notes in < 24h.'],
  }
  const [jp, en, quip] = notes[district]
  spawnSfx(jp, en, district === 'vault' || district === 'minaret' ? 'acid' : 'cyan')
  sayWhisper(en, quip)
}

export function toggleOverdrive() {
  const next = !appStore.get().overdrive
  appStore.set((s) => ({ overdrive: next, interactions: s.interactions + 1 }))
  if (next) {
    spawnSfx('覚醒!!', 'SAKUGA OVERDRIVE', 'blood', 52, 30)
    notify('⚡ SAKUGA OVERDRIVE UNLEASHED — Comets, 2× packet rail & climax ink')
    sayWhisper('SAKUGA 120%', 'Studio Trigger climax budget activated. Watch the sky dome — meteors & twin searchlights online.')
  } else {
    spawnSfx('解除', 'CRUISE MODE', 'acid', 52, 30)
    notify('Sakuga Overdrive disengaged')
    sayWhisper('EQUILIBRIUM', 'Back to cruising altitude. Still faster than your competitor’s staging server.')
  }
  return next
}

export function toggleSalesXray() {
  const next = !appStore.get().salesXray
  appStore.set((s) => ({ salesXray: next, interactions: s.interactions + 1 }))
  if (next) {
    spawnSfx('透視!!', 'SALES X-RAY', 'acid')
    notify('Sales Psychology X-Ray ON — persuasion mechanics revealed')
    sayWhisper('META-SALES', 'Bold move. Now you can see every psychological lever this page is pulling on you in real time.')
  } else {
    notify('Sales Psychology X-Ray hidden')
    sayWhisper('ATELIER LIVE', 'Back to executive view. Notice how the framing still works even after you know the trick?')
  }
  return next
}

export function setHeroChaos(chaos: boolean) {
  appStore.set((s) => ({
    heroChaos: chaos,
    interactions: s.interactions + 1,
    chaosTriggered: s.chaosTriggered + (chaos ? 1 : 0),
  }))
  if (chaos) {
    spawnSfx('崩壊!!', 'FRIDAY 5PM DEPLOY', 'blood', 48, 34)
    sayWhisper(
      'REALITY CHECK',
      'Painfully familiar? Backend blames Frontend, Agency asks for 6 more weeks, and your Stripe webhook just timed out.',
    )
  } else {
    spawnSfx('28ms!!', 'ORDER RESTORED', 'cyan', 48, 34)
    sayWhisper(
      'EQUILIBRIUM',
      'Order restored: 28ms p99, one accountable architect, zero Monday-morning alignment theater.',
    )
  }
}

export function setFinish(finish: FinishId) {
  appStore.set((s) => ({ finish, interactions: s.interactions + 1 }))
  document.documentElement.setAttribute('data-finish', finish)
  try {
    localStorage.setItem('sb.sky', finish)
  } catch {
    /* ignore */
  }
  const sfxMap: Record<FinishId, [string, string, 'acid' | 'cyan' | 'blood']> = {
    obsidian: ['黄昏!', 'SUNSET SKY', 'acid'],
    neon: ['夜勤!', 'NEON CARBON', 'cyan'],
    titanium: ['紅月!', 'BLOOD MOON', 'blood'],
  }
  const [jp, en, tone] = sfxMap[finish]
  spawnSfx(jp, en, tone, 74, 20)
  const quips: Record<FinishId, string> = {
    obsidian: 'Sunset. The golden hour where deploys go out and nobody panics.',
    neon: 'Night shift. Every lit window is a server I would trust with your Black Friday.',
    titanium: 'Blood moon. This is what your infra looks like to me when I read your current AWS bill.',
  }
  sayWhisper('SKY', quips[finish])
}

export function recordLab(lab: LabId) {
  appStore.set((s) => ({
    activeLab: lab,
    interactions: s.interactions + 1,
    labsExplored: s.labsExplored.includes(lab) ? s.labsExplored : [...s.labsExplored, lab],
  }))
  spawnSfx('実弾!', lab.toUpperCase(), 'cyan')
  const quips: Record<LabId, string> = {
    stream: '1.0 KB of HyperLogLog registers tracking unique buyers within ~1.8% of an exact Set. Your RAM bill says thank you.',
    cluster: 'Go ahead — click an API replica on the canvas to assassinate it mid-traffic. Watch the circuit breaker shrug.',
    neural: 'Real Adam backpropagation running in TypeScript at 60fps. Click the heatmap to drop stubborn enterprise buyers.',
    bayesian: 'Compare polite SaaS brochure fluff against high-status revenue copy — or dissect your own headline live.',
  }
  sayWhisper('LIVE PROOF', quips[lab])
}

export function recordInteraction() {
  appStore.set((s) => ({ interactions: s.interactions + 1 }))
}

export function computeIntentScore(s: AppState): number {
  return Math.min(
    100,
    Math.round(
      Math.min(26, s.elapsedSec * 0.42) +
        s.maxScrollPct * 0.28 +
        s.labsExplored.length * 7 +
        Math.min(24, s.interactions * 2.2) +
        (s.salesXray ? 8 : 0),
    ),
  )
}

export function classifyVisitorPersona(s: AppState): { title: string; note: string } {
  const score = computeIntentScore(s)
  if (s.salesXray && s.commissionsChecked > 0) {
    return { title: 'Revenue-Obsessed Founder', note: 'Inspected sales mechanics + pricing ROI' }
  }
  if (s.labsExplored.length >= 3 || s.chaosTriggered >= 2) {
    return { title: 'Hands-On CTO / Principal', note: 'Stress-tested live distributed & ML engines' }
  }
  if (s.commissionsChecked > 0 || s.selectedCommission) {
    return { title: 'High-Intent Decision Maker', note: 'Evaluating commission scope & currency' }
  }
  if (score >= 55) {
    return { title: 'Engaged Operator', note: 'Deep scroll + multi-instrument exploration' }
  }
  return { title: 'Calibrating Signal', note: '100% local in-browser scoring · 0 cookies' }
}

export function resetTelemetry() {
  appStore.set({
    startedAt: performance.now(),
    elapsedSec: 0,
    maxScrollPct: 0,
    interactions: 0,
    labsExplored: [appStore.get().activeLab],
    commissionsChecked: 0,
    chaosTriggered: 0,
    whisper: INITIAL_WHISPER,
  })
  notify('Local session telemetry wiped clean.')
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
