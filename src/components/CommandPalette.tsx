import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { SAAD } from '../data/portfolio'
import { appStore, notify, recordLab, scrollToSection, setFinish, useStore } from '../core/state'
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
        id: 'go-sim',
        group: 'Navigate',
        label: 'Open Revenue × Architecture Twin Engine',
        hint: '§01',
        action: () => scrollToSection('simulator'),
      },
      {
        id: 'lab-stream',
        group: 'Live Suites',
        label: 'Suite 01 · Real-Time Stream & HyperLogLog Engine',
        hint: 'Kafka · HLL',
        action: () => {
          recordLab('stream')
          scrollToSection('suites')
        },
      },
      {
        id: 'lab-cluster',
        group: 'Live Suites',
        label: 'Suite 02 · Distributed Self-Healing Cluster',
        hint: 'Chaos · p99',
        action: () => {
          recordLab('cluster')
          scrollToSection('suites')
        },
      },
      {
        id: 'lab-neural',
        group: 'Live Suites',
        label: 'Suite 03 · Live Neural Buyer Intent Plane',
        hint: 'MLP · Adam',
        action: () => {
          recordLab('neural')
          scrollToSection('suites')
        },
      },
      {
        id: 'lab-bayesian',
        group: 'Live Suites',
        label: 'Suite 04 · Bayesian Experimentation & Copy Studio',
        hint: 'CRO · NLP',
        action: () => {
          recordLab('bayesian')
          scrollToSection('suites')
        },
      },
      {
        id: 'go-arch',
        group: 'Navigate',
        label: 'Inspect Full-Stack Vertical Architecture & Cadence',
        hint: '§03',
        action: () => scrollToSection('architecture'),
      },
      {
        id: 'go-commissions',
        group: 'Navigate',
        label: 'View Commissions & Currency Pricing (USD · EUR · MAD)',
        hint: '§04',
        action: () => scrollToSection('commissions'),
      },
      {
        id: 'go-concierge',
        group: 'Action',
        label: 'Compose a Project Memo in the Commission Concierge',
        hint: 'Hire',
        action: () => scrollToSection('concierge'),
      },
      {
        id: 'copy-email',
        group: 'Action',
        label: `Copy Direct Email (${SAAD.email})`,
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
        group: 'Material Finish',
        label: 'Switch Finish → Obsidian Gold (Champagne Titanium)',
        hint: finish === 'obsidian' ? 'Active' : 'Dark',
        action: () => setFinish('obsidian'),
      },
      {
        id: 'fin-neon',
        group: 'Material Finish',
        label: 'Switch Finish → Neon Carbon (Electric Volt)',
        hint: finish === 'neon' ? 'Active' : 'Volt',
        action: () => setFinish('neon'),
      },
      {
        id: 'fin-titanium',
        group: 'Material Finish',
        label: 'Switch Finish → Titanium Day (Architectural Stone)',
        hint: finish === 'titanium' ? 'Active' : 'Light',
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
        label: `${sound ? 'Mute' : 'Enable'} Acoustic Micro-Feedback`,
        hint: 'Web Audio',
        action: () => {
          const on = toggleSound()
          notify(on ? 'Acoustic feedback enabled' : 'Acoustic feedback muted')
        },
      },
    ],
    [finish, sound, inspector],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((it) => it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q) || it.hint.toLowerCase().includes(q))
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
            placeholder="Jump to a live suite, switch finish, or compose a brief…"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="palette__esc" onClick={close}>
            ESC
          </button>
        </div>

        <div className="palette__list" role="listbox">
          {filtered.length === 0 ? (
            <div className="palette__empty">No matching actions for “{query}”.</div>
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
