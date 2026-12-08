import { useRef, type PointerEvent } from 'react'
import { Frieze } from '../zellige/ornament'
import { mastery } from '../content/profile'
import { SectionHead } from '../components/SectionHead'
import { X } from '../components/XRay'
import { focusSystem, ui } from '../lib/store'
import { scrollToId } from '../lib/scroll'
import { sfx } from '../lib/audio'

function Seal() {
  const pts = (r: number, rot: number) =>
    Array.from({ length: 4 }, (_, i) => {
      const a = rot + (i * Math.PI) / 2
      return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
    }).join(' ')
  return (
    <svg viewBox="0 0 100 100">
      <defs>
        <path id="sealpath" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
      </defs>
      <circle cx="50" cy="50" r="47" />
      <circle cx="50" cy="50" r="30" />
      <polygon points={pts(24, Math.PI / 4)} />
      <polygon points={pts(24, 0)} />
      <circle cx="50" cy="50" r="7" />
      <text>
        <textPath href="#sealpath">MAÂLEM · NEON CARBON · VERIFIED LIVE ·</textPath>
      </text>
    </svg>
  )
}

export function Mastery() {
  const plate = useRef<HTMLDivElement>(null)

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = plate.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`)
    el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
    el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
  }
  const untilt = () => {
    plate.current?.style.setProperty('--rx', '0deg')
    plate.current?.style.setProperty('--ry', '0deg')
  }

  const openProof = (href: string) => {
    sfx.tick(1.15)
    if (href.startsWith('#sys-')) {
      focusSystem(href)
      scrollToId(ui.get().systemsView === 'bay' ? 'work' : href.slice(1))
    } else if (href.startsWith('#')) {
      scrollToId(href.slice(1))
    }
  }

  return (
    <section id="mastery" className="section transcript" data-section="mastery" data-label="04 // VERIFIED DOSSIER">
      <div className="wrap transcript__wrap">
        <div className="transcript__copy">
          <SectionHead
            n="04"
            ar="الإتقان"
            fold={10}
            kicker="Verified Dossier"
            title={
              <>
                Resumes claim.
                <br />
                <em>Systems prove.</em>
              </>
            }
          />
          <X
            title="Executable authority"
            note="Instead of PDF credentials anyone can embellish, every single line on this machined dossier plate launches a live system you can stress-test right now."
            place="tr"
          >
            <p className="transcript__lead" data-rv>
              In the historic guilds of Fès, a maâlem’s rank was read directly in the craft left behind. Mine is forged into
              this page: ten disciplines, every single one wired straight to executable proof you can break, benchmark and judge.
            </p>
          </X>
          <p className="transcript__lead transcript__lead--dim" data-rv>
            Tools evolve every quarter. First-principles mastery compounds forever: architect it, forge it, make it pay.
          </p>
        </div>

        <div className="transcript__stage" onPointerMove={tilt} onPointerLeave={untilt}>
          <div className="paper" ref={plate} data-rv>
            <div className="paper__glare" />
            <Frieze height={16} className="paper__frieze" />
            <header className="paper__head">
              <div>
                <span className="paper__k">
                  {mastery.issuer} · SERIAL {mastery.serial}
                </span>
                <h3>{mastery.title}</h3>
              </div>
              <span className="paper__seal" aria-hidden="true">
                <Seal />
              </span>
            </header>
            <dl className="paper__meta">
              <div>
                <dt>Operator</dt>
                <dd>{mastery.holder}</dd>
              </div>
              <div>
                <dt>Classification</dt>
                <dd>{mastery.rank}</dd>
              </div>
              <div>
                <dt>Verification</dt>
                <dd>{mastery.standard}</dd>
              </div>
              <div>
                <dt>Coverage</dt>
                <dd>{mastery.disciplines.length} disciplines · live bays</dd>
              </div>
            </dl>
            <table className="paper__table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discipline</th>
                  <th className="hide-sm">Live Proof</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mastery.disciplines.map((c) => (
                  <tr key={c.code}>
                    <td className="mono">{c.code}</td>
                    <td>{c.name}</td>
                    <td className="hide-sm">
                      <button className="paper__proof" onClick={() => openProof(c.href)} data-cursor="mount bay">
                        {c.proof} ↗
                      </button>
                    </td>
                    <td className="paper__grade">VERIFIED</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <footer className="paper__foot">
              <div>
                <span className="paper__k">Standing</span>
                <b>MAÂLEM</b>
                <span className="paper__small">earned at the workbench</span>
              </div>
              <div className="paper__sign">
                <span className="paper__signature">{mastery.holder}</span>
                <span className="paper__k">Countersigned by 09 live systems</span>
              </div>
            </footer>
            <Frieze height={16} className="paper__frieze paper__frieze--b" />
          </div>
        </div>
      </div>
    </section>
  )
}
