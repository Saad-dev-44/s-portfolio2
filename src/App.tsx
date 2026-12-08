import { useEffect } from 'react'
import { appStore, notify, setFinish } from './core/state'
import { acoustic } from './core/sound'
import { AtelierBar } from './components/AtelierBar'
import { CommandPalette } from './components/CommandPalette'
import { InspectorOverlay } from './components/InspectorOverlay'
import { ToastCapsule } from './components/ToastCapsule'
import { HeroSection } from './sections/HeroSection'
import { TwinSimulator } from './sections/TwinSimulator'
import { InteractiveLabs } from './sections/InteractiveLabs'
import { StackArchitecture } from './sections/StackArchitecture'
import { CommissionsSection } from './sections/CommissionsSection'
import { ConciergeSection } from './sections/ConciergeSection'
import { FooterSection } from './sections/FooterSection'

export default function App() {
  // Apply persisted hardware finish on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-finish', appStore.get().finish)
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

  // Active section tracking for floating navigation dock
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.section
            if (id) appStore.set({ activeSection: id })
          }
        }
      },
      { rootMargin: '-40% 0px -50% 0px' },
    )
    document.querySelectorAll('[data-section]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Cursor-tracked radial specular sheen on cards
  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element)?.closest?.('.pillar-card, .commission-card, .cadence-card') as HTMLElement | null
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
      card.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])

  // Privacy-first local session telemetry timer & scroll depth
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        appStore.set((s) => ({ elapsedSec: s.elapsedSec + 1 }))
      }
    }, 1000)

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max <= 0) return
      const pct = Math.min(100, Math.round((window.scrollY / max) * 100))
      if (pct > appStore.get().maxScrollPct) {
        appStore.set({ maxScrollPct: pct })
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearInterval(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Global keyboard shortcuts (⌘K, /, I, 1-3 finish switcher)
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
        else if (appStore.get().inspector) appStore.set({ inspector: false })
        return
      }

      if (typing || e.metaKey || e.ctrlKey || e.altKey || appStore.get().paletteOpen) return

      if (e.key === '/') {
        e.preventDefault()
        appStore.set({ paletteOpen: true })
      } else if (e.key === 'i' || e.key === 'I') {
        const next = !appStore.get().inspector
        appStore.set({ inspector: next })
        acoustic.tap()
        notify(next ? 'Architectural Caliper enabled' : 'Architectural Caliper disabled')
      } else if (e.key === '1') {
        setFinish('obsidian')
        acoustic.tap(0.95)
        notify('Finish · Obsidian Gold')
      } else if (e.key === '2') {
        setFinish('neon')
        acoustic.tap(1.15)
        notify('Finish · Neon Carbon')
      } else if (e.key === '3') {
        setFinish('titanium')
        acoustic.tap(1.05)
        notify('Finish · Titanium Day')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <AtelierBar />
      <main id="main-content">
        <HeroSection />
        <TwinSimulator />
        <InteractiveLabs />
        <StackArchitecture />
        <CommissionsSection />
        <ConciergeSection />
      </main>
      <FooterSection />
      <CommandPalette />
      <InspectorOverlay />
      <ToastCapsule />
    </>
  )
}
