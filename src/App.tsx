import { useEffect } from 'react'
import { ui, focusSystem } from './lib/store'
import { startLeadEngine, track } from './lib/leads'
import { scrollToId } from './lib/scroll'
import { SakugaStage } from './carbon/SakugaStage'
import { Boot } from './components/Boot'
import { CutIn, triggerCutIn } from './components/CutIn'
import { Cursor } from './components/Cursor'
import { GridLines } from './components/GridLines'
import { Nav } from './components/Nav'
import { Terminal } from './components/Terminal'
import { LeadPill } from './components/LeadPill'
import { BlueprintInspector, OverclockHud, XRayHud } from './components/Modes'
import { Toasts } from './components/Toasts'
import { toast } from './components/toast'
import { Hero } from './sections/Hero'
import { Thesis } from './sections/Thesis'
import { Systems } from './sections/Systems'
import { Arsenal } from './sections/Arsenal'
import { Mastery } from './sections/Mastery'
import { Process } from './sections/Process'
import { Offers } from './sections/Offers'
import { Contact } from './sections/Contact'
import { Footer } from './sections/Footer'
import { Frieze } from './zellige/ornament'
import { Medals } from './components/Medals'
import { startAchievements, unlock } from './lib/achievements'
import { sfx } from './lib/audio'

function useSectionTracking() {
  useEffect(() => {
    const seen = new WeakSet<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          const id = el.dataset.section!
          const label = el.dataset.label || id
          ui.set({ section: id, sectionLabel: label })
          if (!seen.has(el)) {
            seen.add(el)
            if (id !== 'hero') track.section(id, label)
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const observe = () => document.querySelectorAll('[data-section]').forEach((el) => io.observe(el))
    observe()
    const mo = new MutationObserver(observe)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.01 },
    )
    const scan = () => document.querySelectorAll('[data-rv]:not(.in)').forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}

/** Dynamic 3D perspective spotlight & sheen on every .pillar, .offer__inner, .step, .hero__stat card. */
function useSpotlightCards() {
  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element)?.closest?.('.pillar, .offer__inner, .step, .hero__stat, .deck__tab') as HTMLElement | null
      if (!card) return
      const r = card.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 100
      const y = ((e.clientY - r.top) / r.height) * 100
      card.style.setProperty('--mx', `${x.toFixed(1)}%`)
      card.style.setProperty('--my', `${y.toFixed(1)}%`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
}

function useAnchors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.('a[href^="#"]')
      const id = a?.getAttribute('href')?.slice(1)
      if (!id) return
      if (id.startsWith('sys-')) {
        e.preventDefault()
        focusSystem(id)
        const target = ui.get().systemsView === 'bay' ? 'work' : id
        window.setTimeout(() => scrollToId(target), 20)
        if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
        return
      }
      if (!document.getElementById(id)) return
      e.preventDefault()
      scrollToId(id)
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
    }
    document.addEventListener('click', onClick)
    const id = decodeURIComponent(location.hash.slice(1))
    let t = 0
    if (id) {
      if (id.startsWith('sys-')) focusSystem(id)
      t = window.setTimeout(() => scrollToId(id.startsWith('sys-') && ui.get().systemsView === 'bay' ? 'work' : id, { instant: true }), 140)
    }
    return () => {
      document.removeEventListener('click', onClick)
      clearTimeout(t)
    }
  }, [])
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

function useKeys() {
  useEffect(() => {
    let k = 0
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        ui.set({ terminal: !ui.get().terminal })
        sfx.tick(1.1)
        return
      }
      if (e.key === 'Escape') {
        if (ui.get().terminal) ui.set({ terminal: false })
        else if (ui.get().overclock) {
          ui.set({ overclock: false })
          sfx.overclock(false)
        } else if (ui.get().blueprint) ui.set({ blueprint: false })
        else if (ui.get().xray) ui.set({ xray: false })
        return
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return

      k = e.key === KONAMI[k] || e.key.toLowerCase() === KONAMI[k] ? k + 1 : e.key === KONAMI[0] ? 1 : 0
      if (k === KONAMI.length) {
        k = 0
        ui.set({ overclock: true, blueprint: false })
        sfx.overclock(true)
        track.flag('overclock', 'Entered Thermal Overclock (Konami!)')
        unlock('konami')
        triggerCutIn('LIMITER REMOVED // KONAMI', 'PSYCHOPATH OVERCLOCK', 'crimson', true)
        toast('KONAMI ACCEPTED // THERMAL OVERCLOCK ENGAGED.', 'accent', 3400)
        return
      }
      if (e.key === '/' || e.key === '`') {
        e.preventDefault()
        ui.set({ terminal: true })
        sfx.tick(1.1)
      } else if (e.key === 'x' || e.key === 'X') {
        const on = !ui.get().xray
        ui.set({ xray: on })
        sfx.tick(on ? 1.2 : 0.85)
        if (on) {
          track.flag('xray', 'Turned on X-Ray mode')
          triggerCutIn('OPTICAL SCANNER', 'X-RAY PERSUASION HUD', 'volt', false)
        }
      } else if ((e.key === 'b' || e.key === 'B') && k === 0) {
        const on = !ui.get().blueprint
        ui.set({ blueprint: on, overclock: on ? false : ui.get().overclock })
        sfx.tick(on ? 1.3 : 0.8)
        if (on) {
          track.flag('blueprint', 'Entered Blueprint CAD mode')
          triggerCutIn('SCHEMATIC LAYER', 'CAD WIREFRAME MODE', 'cyan', false)
        }
      } else if (e.key === 'p' || e.key === 'P') {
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
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

export default function App() {
  useEffect(() => startLeadEngine(), [])
  useEffect(() => startAchievements(), [])
  useEffect(() => {
    const onStage = (e: Event) => {
      sfx.unlock()
      toast(`LEAD STAGE → ${(e as CustomEvent).detail}. Telemetry updated.`, 'accent')
    }
    addEventListener('sb:stage', onStage)
    return () => removeEventListener('sb:stage', onStage)
  }, [])
  useSectionTracking()
  useReveal()
  useSpotlightCards()
  useKeys()
  useAnchors()

  return (
    <>
      <SakugaStage />
      <Boot />
      <CutIn />
      <GridLines />
      <Nav />
      <main id="main">
        <Hero />
        <Frieze tone="line" height={28} />
        <Thesis />
        <Frieze tone="line" height={34} />
        <Systems />
        <Frieze tone="line" height={34} />
        <Arsenal />
        <Mastery />
        <Process />
        <Offers />
        <Contact />
      </main>
      <Frieze tone="line" height={32} />
      <Footer />
      <LeadPill />
      <Terminal />
      <BlueprintInspector />
      <OverclockHud />
      <XRayHud />
      <Toasts />
      <Medals />
      <Cursor />
    </>
  )
}
