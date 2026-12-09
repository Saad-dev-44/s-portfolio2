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

  /** Anime Sakuga climax impact: sub-bass drop + sharp metallic harmonic */
  impact() {
    const c = getCtx()
    if (!c) return
    const now = c.currentTime
    const sub = c.createOscillator()
    const subG = c.createGain()
    sub.type = 'sawtooth'
    sub.frequency.setValueAtTime(190, now)
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.24)
    subG.gain.setValueAtTime(0.065, now)
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.26)
    sub.connect(subG).connect(c.destination)
    sub.start(now)
    sub.stop(now + 0.27)

    playChime(c, [880, 1318.5], 0.024)
  },

  /** Fast camera-flight harmonic sweep */
  whoosh() {
    const c = getCtx()
    if (!c) return
    const now = c.currentTime
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.11)
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.22)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23)
    osc.connect(gain).connect(c.destination)
    osc.start(now)
    osc.stop(now + 0.24)
  },

  /** Berserk / Evangelion distorted sub-horn + tritone metallic slash */
  psycho() {
    const c = getCtx()
    if (!c) return
    const now = c.currentTime
    ;[110, 155.56, 220].forEach((freq, i) => {
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = i === 0 ? 'sawtooth' : 'square'
      osc.frequency.setValueAtTime(freq * 1.18, now)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.34)
      gain.gain.setValueAtTime(i === 0 ? 0.055 : 0.018, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36)
      osc.connect(gain).connect(c.destination)
      osc.start(now)
      osc.stop(now + 0.37)
    })
  },
}
