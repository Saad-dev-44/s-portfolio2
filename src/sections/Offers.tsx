import { offers, offersNote } from '../content/profile'
import { SectionHead } from '../components/SectionHead'
import { X } from '../components/XRay'
import { track } from '../lib/leads'
import { usePersona } from '../lib/persona'
import { Emblem } from '../zellige/ornament'
import { sfx } from '../lib/audio'

/** Each commission is a piece of rising complexity — the same rule, more folds. */
const PIECE: Record<string, { fold: number; label: string }> = {
  teardown: { fold: 4, label: '4-fold · surgical audit' },
  build: { fold: 8, label: '8-fold · full production' },
  fractional: { fold: 12, label: '12-fold · embedded lead' },
}

const NOTES: Record<string, { title: string; note: string }> = {
  teardown: {
    title: 'Foot in the door',
    note: 'A low-friction first commission. Once a client sees precision in 5 days, the build scope writes itself.',
  },
  build: {
    title: 'The decoy effect',
    note: 'The flagship tier carries the highest contrast rail and sits cleanly between a diagnostic audit and an executive retainer.',
  },
  fractional: {
    title: 'Price anchor',
    note: 'Anchoring against a monthly senior-architect retainer frames a fixed-scope production build as asymmetric ROI.',
  },
}

export function Offers() {
  const persona = usePersona()
  const pick = persona.featured
  return (
    <section id="offers" className="section offers" data-section="offers" data-label="06 // ENGAGEMENTS">
      <div className="wrap">
        <SectionHead
          n="06"
          ar="العروض"
          fold={9}
          kicker="Engagements"
          title={
            <>
              Three commissions.
              <br />
              <em>One ruthless standard.</em>
            </>
          }
          sub="Fixed scopes, transparent pricing. Every engagement couples deep systems engineering directly with commercial conversion — the entire edge of hiring one operator who masters both."
        />
        <div className="offers__grid">
          {offers.map((o, i) => {
            const featured = o.id === pick
            return (
              <X key={o.id} title={NOTES[o.id].title} note={NOTES[o.id].note} place="in" className={`offer ${featured ? 'offer--featured' : ''}`}>
                <div className="offer__inner" data-rv style={{ ['--d' as string]: `${i * 90}ms` }}>
                  {featured && (
                    <span className="offer__badge">{persona.id === 'any' ? 'RECOMMENDED' : `RECOMMENDED · ${persona.short.toUpperCase()}`}</span>
                  )}
                  <div className="offer__piece">
                    <Emblem n={PIECE[o.id].fold} size={52} variant={featured ? 'tile' : 'line'} className="offer__emb" />
                    <span className="offer__n">
                      0{i + 1} · {PIECE[o.id].label}
                    </span>
                  </div>
                  <div className="offer__head">
                    <h3>{o.name}</h3>
                    <p>{o.pitch}</p>
                  </div>
                  <div className="offer__price">
                    <b>{o.price}</b>
                    <span>{o.cadence}</span>
                  </div>
                  <ul>
                    {o.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                  <a
                    href="#contact"
                    className={`btn ${featured ? 'btn--primary' : 'btn--ghost'} offer__cta`}
                    onClick={() => {
                      sfx.tick(1.15)
                      track.flag('formStart', `Chose an offer: ${o.name}`)
                      window.dispatchEvent(new CustomEvent('sb:offer', { detail: o.id }))
                    }}
                    data-cursor="choose"
                  >
                    {o.cta} <span aria-hidden="true">→</span>
                  </a>
                </div>
              </X>
            )
          })}
        </div>
        <div className="offers__note" data-rv>
          <Emblem n={8} size={30} variant="seal" className="offers__shield" />
          <p>
            <b>{offersNote.guarantee}</b> <span>{offersNote.fine}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
