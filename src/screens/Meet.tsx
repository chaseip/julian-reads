import { useEffect, useRef, useState } from 'react'
import { intro, name, play, reward } from '../lib/audio'
import { isLetter } from '../lib/words'
import { hasPicture, Picture } from '../Picture'
import { Speaker } from '../Speaker'

// First meeting: one thing on the screen, so there is nothing to guess. Hear it, tap it, hear it again.
export function Meet({ item, onDone }: { item: string; onDone: () => void }) {
  const [ready, setReady] = useState(false)
  const [tapped, setTapped] = useState(false)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    void play(intro(item)).then(() => alive.current && setReady(true))
    return () => { alive.current = false }
  }, [])

  const tap = async () => {
    if (!ready || tapped) return
    setTapped(true)
    await play(reward(item))
    if (alive.current) onDone()
  }

  return (
    <div className="step">
      <Speaker onTap={() => { if (ready && !tapped) void play(name(item)) }} />
      <button
        className={`meet ${isLetter(item) ? 'letter' : ''} ${tapped ? 'done' : ''}`}
        style={{ '--n': item.length } as React.CSSProperties}
        onClick={() => void tap()}
      >
        {hasPicture(item) && <Picture word={item} />}
        <b>{item}</b>
      </button>
    </div>
  )
}
