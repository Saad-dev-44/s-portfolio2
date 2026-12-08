import { useEffect, useState } from 'react'
import { ui, useStore } from '../lib/store'
import { leads, computeScore, track } from '../lib/leads'
import { profile } from '../content/profile'
import { audioState, sfx, toggleAudio } from '../lib/audio'
import { unlock } from '../lib/achievements'
import { toast } from './toast'
import { triggerCutIn } from './CutIn'

function useClock(tz: string) {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const i = window.setInterval(() => setT(fmt()), 1000)
    return () => clearInterval(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return t
}

export function Nav() {
  const xray = useStore(ui, (s) => s.xray)
  const blueprint = useStore(ui, (s) => s.blueprint)
  const overclock = useStore(ui, (s) => s.overclock)
  const label = useStore(ui, (s) => s.sectionLabel)
  const hot = useStore(leads, (s) => computeScore(s).total >= 50)
  const audioOn = useStore(audioState, (s) => s.enabled)
  const audioLevel = useStore(audioState, (s) => s.level)
  const time = useClock(profile.timezone)
  const [progress, setProgress] = useState(0)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight
        setProgress(h > 0 ? scrollY / h : 0)
        setScrolled(scrollY > 36)
      })
    }
    on()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [])

  const onAudio = () => {
    const on = toggleAudio()
    if (on) {
      unlock('sfx')
      toast('Procedural Web Audio synth ARMED.', 'accent', 2400)
    }
  }

  const onOverclock = () => {
    const on = !ui.get().overclock
    ui.set({ overclock: on, blueprint: on ? false : ui.get().blueprint })
    sfx.overclock(on)
    if (on) {
      track.flag('overclock', 'Engaged Thermal Overclock')
      unlock('konami')
      triggerCutIn('DOMAIN EXPANSION // 142%', 'PSYCHOPATH MODE', 'crimson', true)
      toast('THERMAL OVERCLOCK // PSYCHOPATH MODE ENGAGED.', 'accent', 3200)
    }
  }

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav__progress" style={{ transform: `scaleX(${progress})` }} />
      <div className="nav__inner">
        <a href="#hero" className="nav__brand" data-cursor="home" onClick={() => sfx.micro()}>
          <svg className="nav__mark" viewBox="-14 -14 28 28" aria-hidden="true">
            <polygon points="-8,-12 8,-12 12,-8 12,8 8,12 -8,12 -12,8 -12,-8" />
            <path d="M5,-5.5 H-4.5 V0 H4.5 V5.5 H-5" className="nav__mark-s" />
          </svg>
          <span className="nav__name">{profile.name}</span>
          <span className="nav__ver hide-sm">MK.IV</span>
        </a>

        <div className="nav__where" aria-hidden="true">
          <span className="nav__where-k">◆</span>
          <span key={label} className="nav__where-v">
            {label}
          </span>
        </div>

        <div className="nav__right">
          <span className="nav__clock" title={`Live local time in ${profile.location}`}>
            <span className="led led--accent led--pulse" /> {profile.locationCode} · {time}
          </span>

          <button
            className={`nav__btn nav__btn--sfx ${audioOn ? 'is-on' : ''}`}
            onClick={onAudio}
            data-cursor={audioOn ? 'mute' : 'arm sfx'}
            aria-pressed={audioOn}
            title="Toggle procedural Web Audio sound engine"
          >
            <span className={`eq ${audioOn ? 'is-on' : ''}`} style={{ ['--lvl' as string]: audioLevel }} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span>{audioOn ? 'SFX' : 'MUTE'}</span>
          </button>

          <button
            className={`nav__btn ${xray ? 'is-on' : ''}`}
            onClick={() => {
              const on = !ui.get().xray
              ui.set({ xray: on })
              sfx.tick(on ? 1.2 : 0.85)
              if (on) track.flag('xray', 'Turned on X-Ray mode')
            }}
            data-cursor={xray ? 'exit x-ray' : 'x-ray'}
            aria-pressed={xray}
            title="X-Ray persuasion mode (X)"
          >
            <kbd>X</kbd>
            <span className="hide-md">X-Ray</span>
          </button>

          <button
            className={`nav__btn hide-sm ${blueprint ? 'is-on' : ''}`}
            onClick={() => {
              const on = !ui.get().blueprint
              ui.set({ blueprint: on, overclock: on ? false : ui.get().overclock })
              sfx.tick(on ? 1.3 : 0.8)
              if (on) track.flag('blueprint', 'Entered Blueprint CAD mode')
            }}
            data-cursor="cad"
            aria-pressed={blueprint}
            title="CAD Blueprint Inspector (B)"
          >
            <kbd>B</kbd>
          </button>

          <button
            className={`nav__btn nav__btn--psycho ${overclock ? 'is-on' : ''}`}
            onClick={onOverclock}
            data-cursor="overclock"
            aria-pressed={overclock}
            title="Thermal Overclock / Psychopath Mode (P)"
          >
            <kbd>P</kbd>
            <span className="hide-lg">OVR</span>
          </button>

          <button
            className="nav__btn nav__btn--term"
            onClick={() => {
              ui.set({ terminal: true })
              sfx.tick(1.1)
            }}
            data-cursor="shell"
            title="Interactive Terminal (⌘K)"
          >
            <kbd>⌘K</kbd>
          </button>

          <a href="#contact" className={`nav__cta ${hot ? 'is-hot' : ''}`} data-cursor="let's go" onClick={() => sfx.tick()}>
            <span>{hot ? 'Let’s talk' : 'Scope a build'}</span>
            <span className="nav__cta-arrow">→</span>
          </a>
        </div>
      </div>
    </header>
  )
}
