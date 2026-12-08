import { createStore } from './store'
import { leads } from './leads'
import { sfx } from './audio'

/**
 * Achievements — the system reacts to curiosity. Every discovery (igniting the core,
 * training the neural net, breaking a live node, engaging thermal overclock) unlocks
 * a machined carbon medal stored locally on this device only.
 */
export const ACHIEVEMENTS = [
  { id: 'lantern', title: 'Core Ignition', desc: 'Detonated a shockwave inside the 3D Carbon Reactor.', fold: 8 },
  { id: 'rule', title: 'Bent the Rule', desc: 'Dragged θ and morphed the geometric construction.', fold: 6 },
  { id: 'xray', title: 'Saw the Wiring', desc: 'Activated X-Ray: conversion architecture, exposed.', fold: 5 },
  { id: 'blueprint', title: 'CAD Precision', desc: 'Entered Blueprint wireframe inspection mode.', fold: 4 },
  { id: 'terminal', title: 'Root Shell', desc: 'Opened the interactive saad.sys command terminal.', fold: 7 },
  { id: 'sfx', title: 'Tactile Synth', desc: 'Armed the live Web Audio procedural sound engine.', fold: 5 },
  { id: 'chaos', title: 'Chaos Engineer', desc: 'Killed a live server or crashed a Kafka consumer on purpose.', fold: 9 },
  { id: 'signalnet', title: 'Neural Architect', desc: 'Injected live data into Signal Net and bent the boundary.', fold: 10 },
  { id: 'apprentice', title: 'Operator', desc: 'Stress-tested three live systems in the Command Deck.', fold: 10 },
  { id: 'maalem', title: 'Maâlem', desc: 'Touched all nine systems. Nothing left untested.', fold: 16 },
  { id: 'konami', title: 'Psychopath', desc: 'Engaged Thermal Overclock (P / Konami / sudo psychopath).', fold: 12 },
  { id: 'commission', title: 'Commissioned', desc: 'Cut, locked and sealed a project brief.', fold: 8 },
] as const

export type AchId = (typeof ACHIEVEMENTS)[number]['id']
const KEY = 'sb.nc.ach'

const load = (): AchId[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => ACHIEVEMENTS.some((a) => a.id === x)) : []
  } catch {
    return []
  }
}

export const achievements = createStore<{ got: AchId[]; queue: AchId[] }>({ got: load(), queue: [] })

export function unlock(id: AchId) {
  const s = achievements.get()
  if (s.got.includes(id)) return
  const got = [...s.got, id]
  achievements.set({ got, queue: [...s.queue, id] })
  sfx.unlock()
  try {
    localStorage.setItem(KEY, JSON.stringify(got))
  } catch {
    /* private mode */
  }
}

export function dismiss() {
  achievements.set((s) => ({ queue: s.queue.slice(1) }))
}

export function resetAchievements() {
  achievements.set({ got: [], queue: [] })
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

/** Derive behavioural achievements from the lead engine event stream. */
export function startAchievements() {
  const check = () => {
    const s = leads.get()
    if (s.flags.xray) unlock('xray')
    if (s.flags.blueprint) unlock('blueprint')
    if (s.flags.overclock) unlock('konami')
    if (s.flags.terminal) unlock('terminal')
    if (s.demos.length >= 3) unlock('apprentice')
    if (s.demos.length >= 9) unlock('maalem')
  }
  check()
  return leads.subscribe(check)
}
