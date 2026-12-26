import { useEffect, useRef, useState } from 'react'
import { clip, play, preload, stop } from '../lib/audio'
import { buildStep, LESSON_STEPS, nextStep, recordBuild, recordCheck, type Step } from '../lib/lesson'
import { getData, setData, today } from '../lib/store'
import { Build } from './Build'
import { Check } from './Check'

export function Lesson({ onExit }: { onExit: () => void }) {
  const [n, setN] = useState(0) // finished steps, not counting corrections
  const [turn, setTurn] = useState(0) // remounts the step component every time
  const [step, setStep] = useState<Step | null>(() => nextStep(getData().learner, getData().on, null))
  const over = n >= LESSON_STEPS || !step
  const lastWord = useRef<string | null>(null)

  useEffect(() => () => stop(), [])
  useEffect(() => { if (over) void play(clip.great) }, [over])
  useEffect(() => {
    if (step) preload([clip.word(step.word), clip.meaning(step.word), clip.teach(step.word), ...[...step.word].map(clip.letter)])
  }, [step])

  const go = (s: Step | null) => { setStep(s); setTurn(t => t + 1) }
  const advance = (word: string) => {
    lastWord.current = word
    setN(n + 1)
    go(nextStep(getData().learner, getData().on, word))
  }

  const built = (s: Extract<Step, { kind: 'build' }>, mistakes: number, helped: boolean) => {
    if (!s.correction) setData({ learner: recordBuild(getData().learner, s.word, mistakes, helped) })
    advance(s.word)
  }
  const checked = (word: string, ok: boolean) => {
    setData({ learner: recordCheck(getData().learner, word, ok, today()) })
    // After a miss he builds that word with it in view: a guess leads to practice, not a prize.
    if (ok) advance(word)
    else go(buildStep(word, 1, true))
  }

  return (
    <main className="screen lesson">
      <header>
        <button className="home" aria-label="Home" onClick={onExit}>
          <svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 6L4 24h6v18h11V30h6v12h11V24h6z" /></svg>
        </button>
        <div className="dots" aria-label={`${n} of ${LESSON_STEPS} done`}>
          {Array.from({ length: LESSON_STEPS }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}
        </div>
      </header>
      {over ? (
        <button className="finish" onClick={onExit}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <path d="M34 22H14q0 32 26 34M86 22h20q0 32-26 34" fill="none" stroke="#d99a00" strokeWidth="8" />
            <path d="M32 12h56v28q0 32-28 36-28-4-28-36z" fill="#f7b500" /><path d="M54 74h12v18H54zM38 92h44v14H38z" fill="#d99a00" />
          </svg>
          <span>Julian</span>
        </button>
      ) : step.kind === 'build'
        ? <Build key={turn} step={step} onDone={(m, h) => built(step, m, h)} />
        : <Check key={turn} step={step} onDone={ok => checked(step.word, ok)} />}
    </main>
  )
}
