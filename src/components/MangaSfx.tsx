import { useEffect, useState } from 'react'
import { appStore, useStore } from '../core/state'

export function MangaSfx() {
  const bursts = useStore(appStore, (s) => s.sfxBursts)
  const [introGone, setIntroGone] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setIntroGone(true), 920)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      {!introGone && (
        <div className="eyecatch" aria-hidden="true">
          <div className="eyecatch__panel eyecatch__panel--top">
            <span>SYSTEM // SAAD</span>
            <em>カサブランカ ・ 第01話</em>
          </div>
          <div className="eyecatch__slash" />
          <div className="eyecatch__panel eyecatch__panel--bot">
            <span>28MS P99 · ZERO EXCUSES</span>
          </div>
        </div>
      )}

      <div className="manga-sfx-layer" aria-hidden="true">
        {bursts.map((b) => (
          <div
            key={b.id}
            className={`manga-sfx manga-sfx--${b.tone}`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              ['--sfx-rot' as string]: `${b.rot}deg`,
            }}
          >
            <span className="manga-sfx__jp">{b.jp}</span>
            <span className="manga-sfx__en">{b.en}</span>
          </div>
        ))}
      </div>
    </>
  )
}
