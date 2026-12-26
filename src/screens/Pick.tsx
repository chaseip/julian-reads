import { useEffect, useRef, useState } from 'react'
import { clip, intro, name, play, reward } from '../lib/audio'
import type { Step } from '../lib/lesson'
import { isLetter } from '../lib/words'
import { hasPicture, Picture } from '../Picture'
import { Speaker } from '../Speaker'

// Match, find and sign are one screen: hear it, tap it. They differ in what is on show.
// Nothing glows and no picture gives the answer away before he taps.
export function Pick({ step, onDone }: { step: Step; onDone: (ok: boolean) => void }) {
  const { kind, item, choices } = step
  const [ready, setReady] = useState(false)
  const [tried, setTried] = useState<string[]>([]) // wrong taps while matching
  const [picked, setPicked] = useState<string | null>(null)
  const alive = useRef(true)
  const ask = kind === 'match' ? intro(item) : name(item)

  useEffect(() => {
    alive.current = true
    // The choices stay hidden until he has heard the question, so there is nothing to tap early.
    void play(ask).then(() => alive.current && setReady(true))
    return () => { alive.current = false }
  }, [])

  const pick = async (c: string) => {
    if (!ready || picked || tried.includes(c)) return
    const ok = c === item
    if (!ok && kind === 'match') {
      // The answer is in view, so he looks again. The wrong one fades and earns nothing.
      setTried(t => [...t, c])
      void play(name(item))
      return
    }
    setPicked(c)
    const first = ok && tried.length === 0
    const says = ok ? [reward(item), ...(first && kind !== 'match' ? [clip.solo] : [])] : [intro(item)]
    for (const s of says) {
      await play(s)
      if (!alive.current) return
    }
    onDone(first)
  }

  const look = (c: string) => picked ? (c === item ? 'answer' : 'faded') : tried.includes(c) ? 'faded' : ''
  return (
    <div className="step">
      <div className="prompt">
        <Speaker onTap={() => { if (ready && !picked) void play(name(item)) }} />
        {kind === 'match' && <div className="model" style={{ '--n': item.length } as React.CSSProperties}>{item}</div>}
        {kind === 'find' && picked === item && hasPicture(item) && <Picture word={item} />}
      </div>
      <div className={`choices ${choices.length === 3 ? 'three' : ''} ${isLetter(item) ? 'letters' : ''} ${ready ? '' : 'waiting'}`}>
        {choices.map(c => (
          <button key={c} aria-label={c} className={`choice ${look(c)}`} onClick={() => void pick(c)}>
            {kind === 'sign' ? <Picture word={c} /> : c}
          </button>
        ))}
      </div>
    </div>
  )
}
