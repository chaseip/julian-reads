import { useEffect, useState } from 'react'
import { clip, intro, name, play, preload, reward, stop } from '../lib/audio'
import { correctionStep, LESSON_STEPS, nextStep, record, type Step } from '../lib/lesson'
import { getData, practising, setData, today } from '../lib/store'
import { ALL_WORDS } from '../lib/words'
import { hasPicture } from '../Picture'
import { Meet } from './Meet'
import { Pick } from './Pick'

const SIGNS = ALL_WORDS.filter(hasPicture)
const choose = (last: string | null) => nextStep(getData().learner, practising(getData()), last, SIGNS)

export function Lesson({ onExit }: { onExit: () => void }) {
  const [n, setN] = useState(0) // finished steps, not counting corrections
  const [turn, setTurn] = useState(0) // remounts the step component every time
  const [step, setStep] = useState<Step | null>(() => choose(null))
  const over = n >= LESSON_STEPS || !step

  useEffect(() => () => stop(), [])
  useEffect(() => { if (over) void play(clip.great) }, [over])
  useEffect(() => { if (step) preload([intro(step.item), name(step.item), reward(step.item)]) }, [step])

  const done = (s: Step, ok: boolean) => {
    const learner = record(getData().learner, s, ok, today())
    setData({ learner })
    setTurn(t => t + 1)
    if (!ok && (s.kind === 'find' || s.kind === 'sign')) {
      setStep(correctionStep(s.item, learner, practising(getData())))
      return
    }
    setN(n + 1)
    setStep(choose(s.item))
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
      ) : step.kind === 'meet'
        ? <Meet key={turn} item={step.item} onDone={() => done(step, true)} />
        : <Pick key={turn} step={step} onDone={ok => done(step, ok)} />}
    </main>
  )
}
