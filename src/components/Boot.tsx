import { useEffect, useState } from 'react'
import { profile } from '../content/profile'

const LOAD = 980
const OPEN = 780

/**
 * ANIME SAKUGA KATANA-SLASH OPENING
 * A 1-second episode title card sliced cleanly in half diagonally by a blazing
 * Acid Volt + Crimson laser blade with a 2-frame manga impact flash.
 * First visit per session; click/key cuts instantly; skipped on reduced motion.
 */
export function Boot() {
  const [show, setShow] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
      return !sessionStorage.getItem('sb.nc.sakuga')
    } catch {
      return false
    }
  })
  const [phase, setPhase] = useState<'arm' | 'slash'>('arm')

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem('sb.nc.sakuga', '1')
    } catch {
      /* ignore */
    }
    document.documentElement.classList.add('is-booting')
    let done = false
    const timers: number[] = []
    const slash = () => {
      if (done) return
      done = true
      setPhase('slash')
      document.documentElement.classList.remove('is-booting')
      timers.push(window.setTimeout(() => setShow(false), OPEN + 120))
    }
    timers.push(window.setTimeout(slash, LOAD))
    window.addEventListener('keydown', slash, { once: true })
    window.addEventListener('pointerdown', slash, { once: true })
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', slash)
      window.removeEventListener('pointerdown', slash)
      document.documentElement.classList.remove('is-booting')
    }
  }, [show])

  if (!show) return null
  return (
    <div className={`slashgate is-${phase}`} aria-hidden="true">
      <div className="slashgate__half slashgate__half--a" />
      <div className="slashgate__half slashgate__half--b" />
      <div className="slashgate__flash" />
      <div className="slashgate__blade" />

      <div className="slashgate__card">
        <span className="slashgate__ep">ACT 00 // {profile.codename}</span>
        <strong className="slashgate__name" data-text={profile.name.toUpperCase()}>
          {profile.name.toUpperCase()}
        </strong>
        <span className="slashgate__ar" lang="ar">
          مْعلّم · هندسة الأنظمة
        </span>
        <span className="slashgate__hint">CLICK OR PRESS ANY KEY TO SLASH IN</span>
      </div>
    </div>
  )
}
