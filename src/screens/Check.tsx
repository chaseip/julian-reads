import { useEffect, useRef, useState } from 'react'
import { clip, play } from '../lib/audio'
import type { Step } from '../lib/lesson'
import { hasPicture, Picture } from '../Picture'
import { Speaker } from '../Speaker'

type CheckStep = Extract<Step, { kind: 'check' }>

// Hear a word, find it among four. No picture, no glow, no hint. One try.
export function Check({ step, onDone }: { step: CheckStep; onDone: (ok: boolean) => void }) {
  const { word, choices } = step
  const [ready, setReady] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    // The words stay hidden until he has heard the question, so there is nothing to tap early.
    void play(clip.word(word)).then(() => alive.current && setReady(true))
    return () => { alive.current = false }
  }, [])

  const pick = async (c: string) => {
    if (!ready || picked) return
    setPicked(c)
    const ok = c === word
    for (const p of ok ? [clip.meaning(word), clip.solo] : [clip.teach(word)]) {
      await play(p)
      if (!alive.current) return
    }
    onDone(ok)
  }

  const right = picked === word
  return (
    <div className="step">
      <div className="prompt">
        <Speaker onTap={() => { if (ready && !picked) void play(clip.word(word)) }} />
        {right && hasPicture(word) && <Picture word={word} />}
      </div>
      <div className="choices" style={{ visibility: ready ? 'visible' : 'hidden' }}>
        {choices.map(c => (
          <button
            key={c}
            className={`choice ${picked ? (c === word ? 'answer' : 'faded') : ''}`}
            onClick={() => void pick(c)}
          >{c}</button>
        ))}
      </div>
    </div>
  )
}
