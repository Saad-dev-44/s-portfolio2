import { createStore } from './store'

/**
 * NEON CARBON — Procedural Web Audio Synthesizer.
 * Zero audio files, zero dependencies: every mechanical click, sub-bass shockwave,
 * chaos alarm, and achievement harmonic is synthesized live with oscillators + filters.
 * Muted by default until the visitor arms SFX in the nav bar or terminal (`sfx`).
 */

export const audioState = createStore({ enabled: false, level: 0 })

let ctx: AudioContext | null = null
let decayTimer = 0

function ensureCtx(): AudioContext | null {
  if (!audioState.get().enabled) return null
  if (typeof window === 'undefined') return null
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

function spike(amount: number) {
  audioState.set({ level: Math.min(1, amount) })
  window.clearTimeout(decayTimer)
  decayTimer = window.setTimeout(() => audioState.set({ level: 0 }), 170)
}

export function setAudioEnabled(on: boolean) {
  audioState.set({ enabled: on })
  if (on) {
    const c = ensureCtx()
    if (c) playArm(c)
  }
}

export function toggleAudio(): boolean {
  const next = !audioState.get().enabled
  setAudioEnabled(next)
  return next
}

function playArm(c: AudioContext) {
  const now = c.currentTime
  const freqs = [330, 495, 660]
  freqs.forEach((f, i) => {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(f, now + i * 0.045)
    gain.gain.setValueAtTime(0.0001, now + i * 0.045)
    gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.045 + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.14)
    osc.connect(gain).connect(c.destination)
    osc.start(now + i * 0.045)
    osc.stop(now + i * 0.045 + 0.15)
  })
  spike(0.8)
}

export const sfx = {
  /** Crisp machined rotary switch detent. */
  tick(pitch = 1) {
    const c = ensureCtx()
    if (!c) return
    const now = c.currentTime
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1150 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(220 * pitch, now + 0.028)
    gain.gain.setValueAtTime(0.055, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)
    osc.connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.035)
    spike(0.45)
  },

  /** Subtle carbon micro-click on hover / bay highlight. */
  micro() {
    const c = ensureCtx()
    if (!c) return
    const now = c.currentTime
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, now)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.015)
    gain.gain.setValueAtTime(0.022, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018)
    osc.connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.02)
    spike(0.25)
  },

  /** Deep electromagnetic shockwave pulse for the 3D Carbon Reactor. */
  pulse() {
    const c = ensureCtx()
    if (!c) return
    const now = c.currentTime
    const sub = c.createOscillator()
    const subGain = c.createGain()
    sub.type = 'sine'
    sub.frequency.setValueAtTime(138, now)
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.34)
    subGain.gain.setValueAtTime(0.14, now)
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38)
    sub.connect(subGain).connect(c.destination)
    sub.start(now)
    sub.stop(now + 0.4)

    const shimmer = c.createOscillator()
    const sGain = c.createGain()
    shimmer.type = 'sawtooth'
    const filt = c.createBiquadFilter()
    filt.type = 'bandpass'
    filt.frequency.setValueAtTime(1400, now)
    filt.frequency.exponentialRampToValueAtTime(280, now + 0.25)
    filt.Q.value = 3
    shimmer.frequency.setValueAtTime(520, now)
    shimmer.frequency.exponentialRampToValueAtTime(140, now + 0.24)
    sGain.gain.setValueAtTime(0.035, now)
    sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26)
    shimmer.connect(filt).connect(sGain).connect(c.destination)
    shimmer.start(now)
    shimmer.stop(now + 0.27)
    spike(1)
  },

  /** Sharp thermal alarm chirp when killing a node or crashing a consumer. */
  alert() {
    const c = ensureCtx()
    if (!c) return
    const now = c.currentTime
    ;[0, 0.085].forEach((offset, idx) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(idx === 0 ? 520 : 340, now + offset)
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 310 : 190, now + offset + 0.07)
      gain.gain.setValueAtTime(0.05, now + offset)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.075)
      osc.connect(gain).connect(c.destination)
      osc.start(now + offset)
      osc.stop(now + offset + 0.08)
    })
    spike(0.95)
  },

  /** Harmonic volt chord for medal unlocks or lead-stage upgrades. */
  unlock() {
    const c = ensureCtx()
    if (!c) return
    const now = c.currentTime
    ;[440, 554.37, 659.25, 880].forEach((f, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(f, now + i * 0.05)
      gain.gain.setValueAtTime(0.0001, now + i * 0.05)
      gain.gain.exponentialRampToValueAtTime(0.048, now + i * 0.05 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.28)
      osc.connect(gain).connect(c.destination)
      osc.start(now + i * 0.05)
      osc.stop(now + i * 0.05 + 0.3)
    })
    spike(0.9)
  },

  /** Turbine spool-up for Psychopath / Thermal Overclock mode. */
  overclock(on: boolean) {
    const c = ensureCtx()
    if (!c) return
    const now = c.currentTime
    const osc = c.createOscillator()
    const filt = c.createBiquadFilter()
    const gain = c.createGain()
    osc.type = 'sawtooth'
    filt.type = 'lowpass'
    osc.frequency.setValueAtTime(on ? 82 : 240, now)
    osc.frequency.exponentialRampToValueAtTime(on ? 245 : 74, now + 0.38)
    filt.frequency.setValueAtTime(on ? 260 : 1800, now)
    filt.frequency.exponentialRampToValueAtTime(on ? 2200 : 220, now + 0.38)
    gain.gain.setValueAtTime(0.06, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42)
    osc.connect(filt).connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.44)
    spike(1)
  },
}
