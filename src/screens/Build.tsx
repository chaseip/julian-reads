import { useEffect, useRef, useState } from 'react'
import { clip, play } from '../lib/audio'
import type { Step } from '../lib/lesson'
import { Picture } from '../Picture'
import { Speaker } from '../Speaker'

type BuildStep = Extract<Step, { kind: 'build' }>
const LOOK_MS = 1800

// He makes the word one letter at a time. The boxes fill left to right, so a tile is
// only accepted when it is the next letter: guessing gets him nowhere quickly.
export function Build({ step, onDone }: { step: BuildStep; onDone: (mistakes: number, helped: boolean) => void }) {
  const { word, level, tiles } = step
  const [used, setUsed] = useState<number[]>([]) // tile indexes, in the order placed
  const [ready, setReady] = useState(false)
  const [showWord, setShowWord] = useState(level < 3)
  const [wrong, setWrong] = useState<{ tile: number; n: number } | null>(null)
  const [slotMisses, setSlotMisses] = useState(0)
  const [finished, setFinished] = useState(false)
  const mistakes = useRef(0)
  const helped = useRef(false)
  const alive = useRef(true)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>()

  const hideSoon = () => {
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => alive.current && setShowWord(false), LOOK_MS)
  }

  useEffect(() => {
    alive.current = true
    void play(level === 3 ? clip.word(word) : clip.teach(word)).then(() => {
      if (!alive.current) return
      setReady(true)
      if (level === 2) hideSoon()
    })
    return () => { alive.current = false; clearTimeout(hideTimer.current) }
  }, [])

  // The speaker repeats the word. Once the word is hidden it also gives another look, which counts as help.
  const listen = () => {
    if (!ready || finished) return
    void play(clip.word(word))
    if (level >= 2 && !showWord) {
      helped.current = true
      setShowWord(true)
      hideSoon()
    }
  }

  const tap = async (i: number) => {
    if (!ready || finished || used.includes(i)) return
    if (tiles[i] !== word[used.length]) {
      mistakes.current += 1
      setSlotMisses(n => n + 1)
      setWrong(w => ({ tile: i, n: (w?.n ?? 0) + 1 }))
      return
    }
    const next = [...used, i]
    setUsed(next)
    setSlotMisses(0)
    setWrong(null)
    const spoken = play(clip.letter(tiles[i]))
    if (next.length < word.length) return
    setFinished(true)
    await spoken
    const clean = mistakes.current === 0 && !helped.current
    for (const c of [clip.meaning(word), ...(clean && level >= 2 ? [clip.solo] : [])]) {
      if (!alive.current) return
      await play(c)
    }
    if (alive.current) onDone(mistakes.current, helped.current)
  }

  const showHint = slotMisses >= 2
  const hint = showHint ? tiles.findIndex((t, i) => t === word[used.length] && !used.includes(i)) : -1

  return (
    <div className="step">
      <div className="prompt">
        <Speaker onTap={listen} />
        {finished ? <Picture word={word} /> : level > 0 && showWord && (
          <div className="model" style={{ '--n': word.length } as React.CSSProperties}>{word}</div>
        )}
      </div>
      <div className={`slots ${finished ? 'done' : ''}`} style={{ '--n': word.length } as React.CSSProperties}>
        {[...word].map((c, i) => (
          <div key={i} className={`slot ${i < used.length ? 'filled' : i === used.length && ready ? 'next' : ''}`}>
            {i < used.length ? c : level === 0 ? <span className="ghost">{c}</span> : null}
          </div>
        ))}
      </div>
      <div className={`tiles ${ready ? '' : 'waiting'}`} style={{ '--n': tiles.length, visibility: finished ? 'hidden' : 'visible' } as React.CSSProperties}>
        {tiles.map((t, i) => (
          <button
            key={wrong?.tile === i ? `${i}-${wrong.n}` : i}
            className={`tile ${used.includes(i) ? 'used' : ''} ${wrong?.tile === i ? 'wrong' : ''} ${hint === i ? 'hint' : ''}`}
            onPointerDown={() => void tap(i)}
          >{t}</button>
        ))}
      </div>
    </div>
  )
}
