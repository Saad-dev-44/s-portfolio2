import { appStore } from './state'

/**
 * Refined Luxury Acoustic Engine (Web Audio API).
 * Zero external MP3s. Synthesizes soft, warm crystalline glass & marimba
 * micro-harmonics (muted by default until enabled in the Atelier Bar).
 */

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (!appStore.get().sound || typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

export function toggleSound(): boolean {
  const next = !appStore.get().sound
  appStore.set({ sound: next })
  if (next) {
    const c = getCtx()
    if (c) playChime(c, [523.25, 659.25, 783.99], 0.032)
  }
  return next
}

function playChime(c: AudioContext, notes: number[], peak = 0.03) {
  const now = c.currentTime
  notes.forEach((freq, i) => {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + i * 0.045)
    gain.gain.setValueAtTime(0.0001, now + i * 0.045)
    gain.gain.exponentialRampToValueAtTime(peak, now + i * 0.045 + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.24)
    osc.connect(gain).connect(c.destination)
    osc.start(now + i * 0.045)
    osc.stop(now + i * 0.045 + 0.26)
  })
}

export const acoustic = {
  /** Subtle machined watch-crown detent click */
  tap(pitch = 1) {
    const c = getCtx()
    if (!c) return
    const now = c.currentTime
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(680 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(240 * pitch, now + 0.026)
    gain.gain.setValueAtTime(0.028, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)
    osc.connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.035)
  },

  /** Warm harmonic confirmation chord */
  confirm() {
    const c = getCtx()
    if (!c) return
    playChime(c, [440, 554.37, 659.25, 880], 0.028)
  },

  /** Soft low pulse when severing a cluster node */
  thud() {
    const c = getCtx()
    if (!c) return
    const now = c.currentTime
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(160, now)
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16)
    gain.gain.setValueAtTime(0.055, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
    osc.connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.19)
  },
}
