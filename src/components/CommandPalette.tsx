import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { SAAD } from '../data/portfolio'
import {
  appStore,
  notify,
  recordLab,
  scrollToSection,
  setFinish,
  setHeroChaos,
  toggleOrbitMode,
  toggleOverdrive,
  togglePsycho,
  toggleSalesXray,
  useStore,
} from '../core/state'
import { acoustic, toggleSound } from '../core/sound'

interface CmdItem {
  id: string
  group: string
  label: string
  hint: string
  action: () => void
}

export function CommandPalette() {
  const open = useStore(appStore, (s) => s.paletteOpen)
  const finish = useStore(appStore, (s) => s.finish)
  const sound = useStore(appStore, (s) => s.sound)
  const inspector = useStore(appStore, (s) => s.inspector)
  const salesXray = useStore(appStore, (s) => s.salesXray)
  const heroChaos = useStore(appStore, (s) => s.heroChaos)
  const orbitMode = useStore(appStore, (s) => s.orbitMode)
  const overdrive = useStore(appStore, (s) => s.overdrive)
  const psycho = useStore(appStore, (s) => s.psycho)

  const [query, setQuery] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const close = () => {
    appStore.set({ paletteOpen: false })
    setQuery('')
  }

  const items: CmdItem[] = useMemo(
    () => [
      {
        id: 'toggle-psycho',
        group: '3D Island Director',
        label: `${psycho ? 'Seal' : 'Unleash'} ☠ Total Eclipse Psycho Mode (Black Sun · 4 SEELE Monoliths · Zero Mercy)`,
        hint: 'Key: P',
        action: () => {
          acoustic.psycho()
          togglePsycho()
        },
      },
      {
        id: 'toggle-orbit',
        group: '3D Island Director',
        label: `${orbitMode ? 'Exit' : 'Enter'} 3D Island Free-Orbit & District Inspector (Spin 360°)`,
        hint: 'Key: O',
        action: () => {
          acoustic.impact()
          toggleOrbitMode()
        },
      },
      {
        id: 'toggle-overdrive',
        group: '3D Island Director',
        label: `${overdrive ? 'Disengage' : 'Unleash'} ⚡ Sakuga Overdrive (Sky Comets, 2× Rail & Climax Flash)`,
        hint: 'Key: X',
        action: () => {
          acoustic.impact()
          toggleOverdrive()
        },
      },
      {
        id: 'toggle-sales-xray',
        group: 'Persuasion',
        label: `${salesXray ? 'Hide' : 'Reveal'} Sales Psychology X-Ray (Why This Page Converts)`,
        hint: 'Key: S',
        action: () => toggleSalesXray(),
      },
      {
        id: 'toggle-hero-chaos',
        group: 'Reality Check',
        label: heroChaos
          ? 'Restore Saad’s Unified Principal Equilibrium'
          : 'Simulate “3 Freelancers & A Prayer” Chaos Mode',
        hint: '3D Hero',
        action: () => {
          setHeroChaos(!heroChaos)
          scrollToSection('hero')
        },
      },
      {
        id: 'go-sim',
        group: 'Navigate',
        label: 'Quantify Funnel Leak in Revenue × Architecture Twin Engine',
        hint: '§01',
        action: () => scrollToSection('simulator'),
      },
      {
        id: 'lab-stream',
        group: 'Live Suites',
        label: 'Suite 01 · Kafka Stream & 1KB HyperLogLog Matrix',
        hint: 'Kafka · HLL',
        action: () => {
          recordLab('stream')
          scrollToSection('suites')
        },
      },
      {
        id: 'lab-cluster',
        group: 'Live Suites',
        label: 'Suite 02 · Friday-5PM Chaos Mesh & p99 Oscilloscope',
        hint: 'Chaos · p99',
        action: () => {
          recordLab('cluster')
          scrollToSection('suites')
        },
      },
      {
        id: 'lab-neural',
        group: 'Live Suites',
        label: 'Suite 03 · Live Adam Synapse Graph & Buyer Intent Net',
        hint: 'MLP · Adam',
        action: () => {
          recordLab('neural')
          scrollToSection('suites')
        },
      },
      {
        id: 'lab-bayesian',
        group: 'Live Suites',
        label: 'Suite 04 · Before/After Copy Surgery & Bayesian CRO',
        hint: 'Copy · Math',
        action: () => {
          recordLab('bayesian')
          scrollToSection('suites')
        },
      },
      {
        id: 'go-arch',
        group: '3D Stack',
        label: 'Inspect Interactive 3D Isometric Exploded Architecture',
        hint: '§03',
        action: () => {
          appStore.set({ stackExploded: true })
          scrollToSection('architecture')
        },
      },
      {
        id: 'go-commissions',
        group: 'Sales & ROI',
        label: 'Open Objection Guillotine & Multi-Currency Commissions (USD · EUR · MAD)',
        hint: '§04',
        action: () => scrollToSection('commissions'),
      },
      {
        id: 'go-concierge',
        group: 'Action',
        label: 'Author 30-Second Brief in the Executive Deal Room',
        hint: 'Hire',
        action: () => scrollToSection('concierge'),
      },
      {
        id: 'copy-email',
        group: 'Action',
        label: `Copy Direct Principal Email (${SAAD.email})`,
        hint: 'Clipboard',
        action: async () => {
          try {
            await navigator.clipboard.writeText(SAAD.email)
            notify(`Copied ${SAAD.email}`)
          } catch {
            notify(SAAD.email)
          }
        },
      },
      {
        id: 'fin-obsidian',
        group: 'Sky Mode',
        label: 'Switch 3D Island Sky → Sunset (Blood-Orange Casablanca Hour)',
        hint: finish === 'obsidian' ? 'Active' : 'Key: 1',
        action: () => setFinish('obsidian'),
      },
      {
        id: 'fin-neon',
        group: 'Sky Mode',
        label: 'Switch 3D Island Sky → Neon Carbon / Night Shift (Electric Cyan & Acid)',
        hint: finish === 'neon' ? 'Active' : 'Key: 2',
        action: () => setFinish('neon'),
      },
      {
        id: 'fin-titanium',
        group: 'Sky Mode',
        label: 'Switch 3D Island Sky → Blood Moon (Crimson Overdrive)',
        hint: finish === 'titanium' ? 'Active' : 'Key: 3',
        action: () => setFinish('titanium'),
      },
      {
        id: 'toggle-inspector',
        group: 'Tools',
        label: `${inspector ? 'Disable' : 'Enable'} Architectural Caliper Inspector`,
        hint: 'Key: I',
        action: () => {
          const next = !appStore.get().inspector
          appStore.set({ inspector: next })
          notify(next ? 'Architectural Caliper enabled' : 'Architectural Caliper off')
        },
      },
      {
        id: 'toggle-audio',
        group: 'Tools',
        label: `${sound ? 'Mute' : 'Enable'} Synthesized Watch-Crown Acoustics`,
        hint: 'Web Audio',
        action: () => {
          const on = toggleSound()
          notify(on ? 'Acoustic feedback enabled' : 'Acoustic feedback muted')
        },
      },
    ],
    [finish, sound, inspector, salesXray, heroChaos, orbitMode, overdrive, psycho],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q) ||
        it.hint.toLowerCase().includes(q),
    )
  }, [items, query])

  useEffect(() => {
    setIdx(0)
  }, [query, open])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  if (!open) return null

  const runItem = (item: CmdItem) => {
    acoustic.tap(1.1)
    close()
    item.action()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered[idx]) {
      e.preventDefault()
      runItem(filtered[idx])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
  }

  return (
    <div className="palette-scrim" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div className="palette__search">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7.2" cy="7.2" r="4.8" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.8 10.8L13.8 13.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            id="command-palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Reveal Sales X-Ray, break an engine, switch finish, or author brief…"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="palette__esc" onClick={close}>
            ESC
          </button>
        </div>

        <div className="palette__list" role="listbox">
          {filtered.length === 0 ? (
            <div className="palette__empty">No matching commands for “{query}”.</div>
          ) : (
            filtered.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={i === idx}
                className={`palette__item ${i === idx ? 'is-selected' : ''}`}
                onPointerEnter={() => setIdx(i)}
                onClick={() => runItem(item)}
              >
                <span className="palette__group">{item.group}</span>
                <span className="palette__label">{item.label}</span>
                <span className="palette__hint">{item.hint}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
