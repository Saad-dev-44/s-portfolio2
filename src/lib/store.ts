import { useSyncExternalStore } from 'react'

/** A tiny global store. No Redux, no Zustand — useSyncExternalStore is enough. */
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
      const p = typeof patch === 'function' ? patch(state) : patch
      state = { ...state, ...p }
      subs.forEach((f) => f())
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

/* ── UI state ─────────────────────────────────────────────────────────────── */
export type ReactorMode = 'carbon' | 'thermal' | 'wire'
export type SystemsView = 'bay' | 'stack'

export interface UIState {
  xray: boolean
  blueprint: boolean
  overclock: boolean
  terminal: boolean
  section: string
  sectionLabel: string
  activeSystem: string
  systemsView: SystemsView
  reactorMode: ReactorMode
}

export const ui = createStore<UIState>({
  xray: false,
  blueprint: false,
  overclock: false,
  terminal: false,
  section: 'hero',
  sectionLabel: '00 // INDEX',
  activeSystem: 'signalnet',
  systemsView: 'bay',
  reactorMode: 'carbon',
})

/** Map any DOM anchor (#sys-loadlab) or system key (loadlab) to canonical system key. */
export const SYSTEM_KEYS = [
  'signalnet',
  'datariver',
  'loadlab',
  'zellige',
  'funnel',
  'splitmind',
  'copyforge',
  'leadradar',
  'thissite',
] as const

export function focusSystem(keyOrDom: string) {
  const key = keyOrDom.replace(/^#?sys-/, '').toLowerCase()
  if ((SYSTEM_KEYS as readonly string[]).includes(key)) {
    ui.set({ activeSystem: key })
  }
}
