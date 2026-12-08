import { profile } from '../content/profile'
import { ui, useStore } from '../lib/store'
import { ACHIEVEMENTS, achievements } from '../lib/achievements'
import { sfx } from '../lib/audio'

const NAV = [
  ['01 · The rule', '#thesis'],
  ['02 · Command Deck', '#work'],
  ['03 · Arsenal Graph', '#arsenal'],
  ['04 · Verified Dossier', '#mastery'],
  ['05 · Execution Protocol', '#process'],
  ['06 · Engagements', '#offers'],
  ['07 · Commission Brief', '#contact'],
]

const SECRETS: [string, string][] = [
  ['⌘K  /', 'Command Shell'],
  ['X', 'X-Ray Persuasion HUD'],
  ['B', 'CAD Wireframe Inspector'],
  ['P', 'Thermal Overclock (Psychopath)'],
  ['↑↑↓↓←→←→BA', 'Konami Overclock'],
  ['hire()', 'in DevTools console'],
]

export function Footer() {
  const got = useStore(achievements, (s) => s.got.length)
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__grid">
          <div className="footer__col">
            <span className="footer__k">NAVIGATE</span>
            {NAV.map(([l, h]) => (
              <a key={h} href={h} onClick={() => sfx.micro()}>
                {l}
              </a>
            ))}
          </div>
          <div className="footer__col">
            <span className="footer__k">DIRECT CHANNELS</span>
            {profile.socials
              .filter((s) => s.href)
              .map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              ))}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
          <div className="footer__col">
            <span className="footer__k">HIDDEN PROTOCOLS</span>
            {SECRETS.map(([k, l]) => (
              <span key={k} className="footer__secret">
                <kbd>{k}</kbd> {l}
              </span>
            ))}
            <span className="footer__secret footer__ach">
              <kbd>◆ {got}/{ACHIEVEMENTS.length}</kbd> medals unlocked
            </span>
          </div>
          <div className="footer__col footer__col--cta">
            <span className="footer__k">OPERATOR STATUS</span>
            <p>
              <span className="led led--accent led--pulse" /> {profile.availability}
            </p>
            <div className="footer__btns">
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  ui.set({ terminal: true })
                  sfx.tick()
                }}
              >
                Open Shell <kbd>⌘K</kbd>
              </button>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  const on = !ui.get().overclock
                  ui.set({ overclock: on, blueprint: false })
                  sfx.overclock(on)
                }}
              >
                Overclock <kbd>P</kbd>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="footer__mark" aria-hidden="true">
        <span>SAAD</span>
        <span>BHALIL</span>
      </div>
      <p className="wrap footer__itqan">
        <span className="footer__ar" lang="ar" dir="rtl">
          صُنع بإتقان
        </span>
        <span>
          Forged with <i>itqān</i> — the old duty of craft: whatever you engineer, build it without compromise.
        </span>
      </p>
      <div className="wrap footer__bottom">
        <span>
          © {new Date().getFullYear()} {profile.name} · {profile.codename}. Zero templates. Zero UI kits.
        </span>
        <span className="footer__build">
          branch neon-carbon · commit {__COMMIT__} · {profile.location}
        </span>
        <a href="#hero">Back to top ↑</a>
      </div>
    </footer>
  )
}
