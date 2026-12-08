import { useEffect, useRef, useState } from 'react'
import { ui, useStore, focusSystem } from '../lib/store'
import { leads, computeScore, stageOf } from '../lib/leads'
import { useTween } from '../lib/hooks'
import { scrollToId } from '../lib/scroll'
import { hankin, pathOf } from '../zellige/ornament'
import { sfx } from '../lib/audio'

const STAR = pathOf(hankin(8, 17.5, 52).star)

/** Always-on behavioral lead score telemetry capsule. Click opens SYS-05 Lead Radar. */
export function LeadPill() {
  const s = useStore(leads, (x) => x)
  const { total } = computeScore(s)
  const st = stageOf(total)
  const shown = useTween(total, 5)
  const [visible, setVisible] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const lastFlash = useRef('')
  if (flash) lastFlash.current = flash
  const lastLen = useRef(0)

  useEffect(() => {
    const on = () => setVisible(scrollY > innerHeight * 0.55)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (s.events.length > lastLen.current) {
      const e = s.events[s.events.length - 1]
      lastLen.current = s.events.length
      if (e.pts > 0 || e.kind === 'stage') {
        setFlash(e.kind === 'stage' ? e.label : `+${e.pts}  ${e.label}`)
        const t = window.setTimeout(() => setFlash(null), 2600)
        return () => clearTimeout(t)
      }
    }
  }, [s.events])

  const openRadar = () => {
    sfx.tick(1.1)
    focusSystem('leadradar')
    scrollToId(ui.get().systemsView === 'bay' ? 'work' : 'sys-leadradar')
  }

  return (
    <button
      className={`leadpill ${visible ? 'is-visible' : ''} stage-${st.name.replace(/\W/g, '').toLowerCase()}`}
      onClick={openRadar}
      data-cursor="inspect"
      aria-label={`Your lead score is ${total} out of 100, stage ${st.name}. Open Lead Radar.`}
    >
      <span className="leadpill__ring">
        <svg viewBox="-19 -19 38 38">
          <path d={STAR} className="leadpill__track" />
          <path d={STAR} className="leadpill__arc" pathLength={100} style={{ strokeDashoffset: 100 - shown }} />
        </svg>
        <b>{Math.round(shown)}</b>
      </span>
      <span className="leadpill__text">
        <span className="leadpill__k">LEAD TELEMETRY</span>
        <span className="leadpill__v">{st.name}</span>
      </span>
      <span className={`leadpill__flash ${flash ? 'is-on' : ''}`}>{flash ?? lastFlash.current}</span>
    </button>
  )
}
