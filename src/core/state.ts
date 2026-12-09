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

export interface WhisperNote {
  id: number
  tag: string
  text: string
}

export interface AppState {
  finish: FinishId
  sound: boolean
  paletteOpen: boolean
  inspector: boolean
  salesXray: boolean
  heroChaos: boolean
  stackExploded: boolean
  activeSection: string
  heroPillar: 0 | 1 | 2
  activeLab: LabId
  currency: CurrencyCode
  selectedCommission: string | null
  toast: { id: number; text: string } | null
  whisper: WhisperNote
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
  tag: 'NARRATOR',
  text: 'Welcome to the island. Flip “3 Freelancers & A Prayer” and watch it burn — or press S to see how this page is selling to you.',
}

export const appStore = createStore<AppState>({
  finish: loadFinish(),
  sound: false,
  paletteOpen: false,
  inspector: false,
  salesXray: false,
  heroChaos: false,
  stackExploded: true,
  activeSection: 'hero',
  heroPillar: 0,
  activeLab: 'stream',
  currency: 'USD',
  selectedCommission: null,
  toast: null,
  whisper: INITIAL_WHISPER,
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

export function toggleSalesXray() {
  const next = !appStore.get().salesXray
  appStore.set((s) => ({ salesXray: next, interactions: s.interactions + 1 }))
  if (next) {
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
    sayWhisper(
      'REALITY CHECK',
      'Painfully familiar? Backend blames Frontend, Agency asks for 6 more weeks, and your Stripe webhook just timed out.',
    )
  } else {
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
