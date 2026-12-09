import {
  appStore,
  focusDistrict,
  scrollToSection,
  spawnSfx,
  toggleOrbitMode,
  toggleOverdrive,
  togglePsycho,
  useStore,
} from '../core/state'
import { acoustic } from '../core/sound'
import { ISLAND_LABELS } from '../world/WorldCanvas'

const CHAPTERS = [
  { id: 'hero', num: '01', jp: '序', title: 'The Architect' },
  { id: 'simulator', num: '02', jp: '漏', title: 'The Leak' },
  { id: 'suites', num: '03', jp: '弾', title: 'Live Fire' },
  { id: 'architecture', num: '04', jp: '塔', title: 'The Tower' },
  { id: 'commissions', num: '05', jp: '値', title: 'The Price' },
  { id: 'concierge', num: '06', jp: '約', title: 'The Deal' },
] as const

export function DirectorHud() {
  const orbitMode = useStore(appStore, (s) => s.orbitMode)
  const orbitDistrict = useStore(appStore, (s) => s.orbitDistrict)
  const overdrive = useStore(appStore, (s) => s.overdrive)
  const psycho = useStore(appStore, (s) => s.psycho)
  const activeSection = useStore(appStore, (s) => s.activeSection)

  const currentInfo = ISLAND_LABELS.find((l) => l.id === orbitDistrict) ?? ISLAND_LABELS[0]

  return (
    <>
      {/* Right-Edge Vertical Manga Chapter Spine */}
      <aside className="chapter-spine" aria-label="Episode quick warp" data-no-pulse>
        {CHAPTERS.map((ch) => {
          const active = activeSection === ch.id && !orbitMode
          return (
            <button
              key={ch.id}
              type="button"
              className={`chapter-spine__btn ${active ? 'is-active' : ''}`}
              title={`EP.${ch.num} — ${ch.title}`}
              onClick={() => {
                acoustic.whoosh()
                if (appStore.get().orbitMode) toggleOrbitMode(false)
                spawnSfx(`${ch.jp}!`, `EP.${ch.num}`, 'acid', 84, 42)
                scrollToSection(ch.id)
              }}
            >
              <span className="chapter-spine__num">{ch.num}</span>
              <span className="chapter-spine__jp" aria-hidden="true">
                {ch.jp}
              </span>
            </button>
          )
        })}
      </aside>

      {/* Top-Right Floating 3D Island Director & Psycho Controls */}
      <div className="director-dock" data-no-pulse data-no-orbit>
        <button
          type="button"
          id="toggle-psycho-btn"
          className={`director-btn director-btn--psycho ${psycho ? 'is-active is-psycho' : ''}`}
          onClick={() => {
            acoustic.psycho()
            togglePsycho()
          }}
          aria-pressed={psycho}
          title="Unleash Total Black Eclipse, 4 SEELE Monoliths & Zero-Mercy Psycho Mode (Shortcut: P)"
        >
          <span>{psycho ? '☠ Psycho ON' : '☠ Psycho'}</span>
          <kbd>P</kbd>
        </button>

        <button
          type="button"
          id="toggle-orbit-btn"
          className={`director-btn ${orbitMode ? 'is-active is-cyan' : ''}`}
          onClick={() => {
            acoustic.impact()
            toggleOrbitMode()
          }}
          aria-pressed={orbitMode}
          title="Part the dossier curtains and spin/zoom the 3D island freely (Shortcut: O)"
        >
          <span className="director-btn__led" aria-hidden="true" />
          <span>{orbitMode ? 'Exit 3D' : '3D Orbit'}</span>
          <kbd>O</kbd>
        </button>

        <button
          type="button"
          id="toggle-overdrive-btn"
          className={`director-btn ${overdrive ? 'is-active is-blood' : ''}`}
          onClick={() => {
            acoustic.impact()
            toggleOverdrive()
          }}
          aria-pressed={overdrive}
          title="Unleash Studio Trigger Sakuga Overdrive: sky comets, 2× rail & impact slash (Shortcut: X)"
        >
          <span>{overdrive ? '⚡ Sakuga ON' : '⚡ Sakuga'}</span>
          <kbd>X</kbd>
        </button>
      </div>

      {/* Interactive 3D Island District Inspector Bar (shown when Free-Orbit is active) */}
      {orbitMode && (
        <div className="orbit-hud" role="region" aria-label="3D Island District Inspector" data-no-pulse data-no-orbit>
          <div className="orbit-hud__top">
            <span className="orbit-hud__badge">3D DIRECTOR MODE · DRAG TO SPIN 360° · SCROLL TO ZOOM</span>
            <button
              type="button"
              className="orbit-hud__close"
              onClick={() => {
                acoustic.tap()
                toggleOrbitMode(false)
              }}
            >
              ✕ Return to Dossier <kbd>ESC</kbd>
            </button>
          </div>

          <div className="orbit-hud__tabs" role="tablist">
            {ISLAND_LABELS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={orbitDistrict === item.id}
                className={`orbit-tab ${orbitDistrict === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  acoustic.whoosh()
                  focusDistrict(item.id)
                }}
              >
                <span className="orbit-tab__ep">{item.ep}</span>
                <span>{item.title}</span>
                <em aria-hidden="true">{item.jp}</em>
              </button>
            ))}
          </div>

          <div className="orbit-hud__foot">
            <div className="orbit-hud__spec">
              <strong>
                {currentInfo.ep} // {currentInfo.title.toUpperCase()}
              </strong>
              <span>{currentInfo.spec}</span>
            </div>

            {currentInfo.target ? (
              <button
                type="button"
                className="btn btn--acid btn-luxe--sm"
                onClick={() => {
                  const target = currentInfo.target!
                  acoustic.confirm()
                  toggleOrbitMode(false)
                  window.setTimeout(() => scrollToSection(target), 60)
                }}
              >
                Warp to {currentInfo.ep} Dossier →
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--acid btn-luxe--sm"
                onClick={() => {
                  acoustic.confirm()
                  toggleOrbitMode(false)
                  window.setTimeout(() => scrollToSection('concierge'), 60)
                }}
              >
                Hire Casablanca Principal →
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
