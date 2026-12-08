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
    const v = localStorage.getItem('sb.finish') as FinishId | null
    if (v === 'obsidian' || v === 'neon' || v === 'titanium') return v
  } catch {
    /* ignore */
  }
  return 'obsidian'
}

export interface AppState {
  finish: FinishId
  sound: boolean
  paletteOpen: boolean
  inspector: boolean
  activeSection: string
  heroPillar: 0 | 1 | 2
  activeLab: LabId
  currency: CurrencyCode
  selectedCommission: string | null
  toast: { id: number; text: string } | null
  // Privacy-first local session telemetry
  startedAt: number
  elapsedSec: number
  maxScrollPct: number
  interactions: number
  labsExplored: LabId[]
}

export const appStore = createStore<AppState>({
  finish: loadFinish(),
  sound: false,
  paletteOpen: false,
  inspector: false,
  activeSection: 'hero',
  heroPillar: 0,
  activeLab: 'stream',
  currency: 'USD',
  selectedCommission: null,
  toast: null,
  startedAt: typeof performance !== 'undefined' ? performance.now() : 0,
  elapsedSec: 0,
  maxScrollPct: 0,
  interactions: 0,
  labsExplored: ['stream'],
})

let toastSeq = 0
let toastTimer = 0

export function notify(text: string, ms = 2800) {
  const id = ++toastSeq
  appStore.set({ toast: { id, text } })
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    if (appStore.get().toast?.id === id) appStore.set({ toast: null })
  }, ms)
}

export function setFinish(finish: FinishId) {
  appStore.set((s) => ({ finish, interactions: s.interactions + 1 }))
  document.documentElement.setAttribute('data-finish', finish)
  try {
    localStorage.setItem('sb.finish', finish)
  } catch {
    /* ignore */
  }
}

export function recordLab(lab: LabId) {
  appStore.set((s) => ({
    activeLab: lab,
    interactions: s.interactions + 1,
    labsExplored: s.labsExplored.includes(lab) ? s.labsExplored : [...s.labsExplored, lab],
  }))
}

export function recordInteraction() {
  appStore.set((s) => ({ interactions: s.interactions + 1 }))
}

export function resetTelemetry() {
  appStore.set({
    startedAt: performance.now(),
    elapsedSec: 0,
    maxScrollPct: 0,
    interactions: 0,
    labsExplored: [appStore.get().activeLab],
  })
  notify('Local session telemetry cleared.')
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
