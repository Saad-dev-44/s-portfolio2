import { useEffect } from 'react'
import {
  appStore,
  notify,
  sayWhisper,
  setFinish,
  spawnSfx,
  toggleOrbitMode,
  toggleOverdrive,
  togglePsycho,
  toggleSalesXray,
} from './core/state'
import { acoustic } from './core/sound'
import { AtelierBar } from './components/AtelierBar'
import { WorldCanvas } from './world/WorldCanvas'
import { CommandPalette } from './components/CommandPalette'
import { InspectorOverlay } from './components/InspectorOverlay'
import { ToastCapsule } from './components/ToastCapsule'
import { MangaSfx } from './components/MangaSfx'
import { DirectorHud } from './components/DirectorHud'
import { PsychoReticle } from './components/PsychoReticle'
import { HeroSection } from './sections/HeroSection'
import { TwinSimulator } from './sections/TwinSimulator'
import { InteractiveLabs } from './sections/InteractiveLabs'
import { StackArchitecture } from './sections/StackArchitecture'
import { CommissionsSection } from './sections/CommissionsSection'
import { ConciergeSection } from './sections/ConciergeSection'
import { FooterSection } from './sections/FooterSection'

export default function App() {
  useEffect(() => {
    document.documentElement.setAttribute('data-finish', appStore.get().finish)
    const params = new URLSearchParams(window.location.search)
    if (params.get('psycho') === '1') togglePsycho(true)
    if (params.get('overdrive') === '1') toggleOverdrive()
    if (params.get('orbit') === '1') toggleOrbitMode(true)
    const hash = window.location.hash.replace(/^#/, '')
    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(hash)
        if (el) el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
      }, 60)
    }
  }, [])

  // Smooth scroll-reveal observer
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.02 },
    )
    const observeAll = () => document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => io.observe(el))
    observeAll()
    const mo = new MutationObserver(observeAll)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  // Active section tracking + contextual Sentient Whisper commentary on first scroll arrival
  useEffect(() => {
    const visited = new Set<string>(['hero'])
    const sectionQuips: Record<string, [string, string]> = {
      simulator: ['EP.02 THE LEAK', 'Those cyan waterfalls are your revenue falling off the island. Load "Un-tuned Agency Stack" and weep.'],
      suites: ['EP.03 LIVE FIRE', 'Zero Figma mockups. Assassinate an API pod, crash a Kafka worker, bully the neural net. It forgives you.'],
      architecture: ['EP.04 THE TOWER', 'See the floating stack on the island? Explode it here. Every slab has an ADR, because I am that guy.'],
      commissions: ['EP.05 THE PRICE', 'Skipped straight to pricing? Respect. Hit the Objection Guillotine first.'],
      concierge: ['EP.06 THE DEAL', 'Three clicks writes your Week-1 prescription. The lighthouse is on. I reply in under 24h.'],
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.section
            if (id) {
              appStore.set({ activeSection: id })
              if (!visited.has(id) && sectionQuips[id]) {
                visited.add(id)
                sayWhisper(sectionQuips[id][0], sectionQuips[id][1])
              }
            }
          }
        }
      },
      { rootMargin: '-38% 0px -50% 0px' },
    )
    document.querySelectorAll('[data-section]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Privacy-first local session telemetry + Psychological Mind-Reader Stalker Engine
  useEffect(() => {
    let idleTicks = 0
    const idleRoasted = new Set<string>()
    let leftTabCount = 0

    const idleTaunts: Record<string, string> = {
      hero: 'Stopped moving? Calculating how much your last agency billed you for a 400ms template?',
      simulator: 'Staring at the leak math? Every 10 seconds you hesitate, another slow checkout bounces.',
      suites: 'Don’t be shy — click an API pod to assassinate it. My systems enjoy the abuse.',
      architecture: 'Reading the ADRs closely? Good. Notice there are zero microservice ego-projects in here.',
      commissions: 'Doing the math on my fee? Your unoptimized funnel leaked more than that since Monday.',
      concierge: 'Cursor hovering over the Deal Room? Three clicks, 30 seconds, zero SDR qualification circus.',
    }

    const resetIdle = () => {
      idleTicks = 0
    }

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        appStore.set((s) => ({ elapsedSec: s.elapsedSec + 1 }))
        idleTicks++
        const sec = appStore.get().activeSection
        if (idleTicks === 13 && !idleRoasted.has(sec) && idleTaunts[sec]) {
          idleRoasted.add(sec)
          sayWhisper('MIND READER', idleTaunts[sec])
        }
      }
    }, 1000)

    const onVisChange = () => {
      if (!document.hidden) {
        leftTabCount++
        spawnSfx('監視!!', 'CAUGHT YOU', 'blood', 76, 22)
        sayWhisper(
          'TAB RETURN',
          leftTabCount === 1
            ? 'Welcome back. Checked your own site’s Lighthouse score, or comparing me to a 12-person agency?'
            : 'Back again. Close the other tabs — none of them can ship a 28ms stack + conversion engine solo.',
        )
      }
    }

    const onCopy = () => {
      spawnSfx('盗聴!!', 'COPIED TO SLACK', 'acid', 68, 24)
      sayWhisper(
        'CLIPBOARD',
        'Pasting me into founder Slack? Tell your co-founder p99 is 28ms and I don’t do daily standups.',
      )
    }

    const onScroll = () => {
      idleTicks = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max <= 0) return
      const pct = Math.min(100, Math.round((window.scrollY / max) * 100))
      if (pct > appStore.get().maxScrollPct) {
        appStore.set({ maxScrollPct: pct })
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', resetIdle, { passive: true })
    window.addEventListener('keydown', resetIdle, { passive: true })
    document.addEventListener('visibilitychange', onVisChange)
    document.addEventListener('copy', onCopy)
    return () => {
      clearInterval(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', resetIdle)
      window.removeEventListener('keydown', resetIdle)
      document.removeEventListener('visibilitychange', onVisChange)
      document.removeEventListener('copy', onCopy)
    }
  }, [])

  // Global keyboard shortcuts (⌘K, /, P for Psycho Eclipse, O for Orbit, X for Sakuga, S for Sales X-Ray, I for Calipers, 1-3 skies)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        acoustic.tap(1.1)
        appStore.set((s) => ({ paletteOpen: !s.paletteOpen }))
        return
      }

      if (e.key === 'Escape') {
        if (appStore.get().paletteOpen) appStore.set({ paletteOpen: false })
        else if (appStore.get().orbitMode) toggleOrbitMode(false)
        else if (appStore.get().inspector) appStore.set({ inspector: false })
        return
      }

      if (typing || e.metaKey || e.ctrlKey || e.altKey || appStore.get().paletteOpen) return

      if (e.key === '/') {
        e.preventDefault()
        appStore.set({ paletteOpen: true })
      } else if (e.key === 'p' || e.key === 'P') {
        acoustic.psycho()
        togglePsycho()
      } else if (e.key === 'o' || e.key === 'O') {
        acoustic.impact()
        toggleOrbitMode()
      } else if (e.key === 'x' || e.key === 'X') {
        acoustic.impact()
        toggleOverdrive()
      } else if (e.key === 's' || e.key === 'S') {
        acoustic.confirm()
        toggleSalesXray()
      } else if (e.key === 'i' || e.key === 'I') {
        const next = !appStore.get().inspector
        appStore.set({ inspector: next })
        acoustic.tap()
        notify(next ? 'Architectural Caliper enabled' : 'Architectural Caliper disabled')
      } else if (e.key === '1') {
        setFinish('obsidian')
        acoustic.tap(0.95)
        notify('Sky · Sunset')
      } else if (e.key === '2') {
        setFinish('neon')
        acoustic.tap(1.15)
        notify('Sky · Night Shift')
      } else if (e.key === '3') {
        setFinish('titanium')
        acoustic.tap(1.05)
        notify('Sky · Blood Moon')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <WorldCanvas />
      <div className="paper-grain" aria-hidden="true" />
      <AtelierBar />
      <main id="main-content" className="dossier-curtain">
        <HeroSection />
        <TwinSimulator />
        <InteractiveLabs />
        <StackArchitecture />
        <CommissionsSection />
        <ConciergeSection />
      </main>
      <div className="dossier-curtain">
        <FooterSection />
      </div>
      <DirectorHud />
      <PsychoReticle />
      <MangaSfx />
      <CommandPalette />
      <InspectorOverlay />
      <ToastCapsule />
    </>
  )
}
