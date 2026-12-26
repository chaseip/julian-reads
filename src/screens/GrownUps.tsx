import { play, clip, stop } from '../lib/audio'
import { activeItems, CHOICES, itemState, NEEDED, WINDOW, type Learner } from '../lib/lesson'
import { practising, resetProgress, setData, useData, type Mode, type Voice } from '../lib/store'
import { ALL_WORDS, LETTERS, WORD_GROUPS } from '../lib/words'

const HELP = ['Meeting it', 'Matching it', 'Finding it among 3', 'Finding it among 4']

function status(l: Learner, w: string, active: boolean) {
  const s = itemState(l, w)
  if (s.known) return 'Knows it'
  if (s.lastStep < 0) return active ? 'Up next' : 'Not started'
  return HELP[s.level]
}

export function GrownUps({ onExit }: { onExit: () => void }) {
  const data = useData()
  const { learner, on, mode, voice, rate } = data
  const active = activeItems(learner, practising(data))
  const checks = Object.values(learner.words).flatMap(s => s.checks.slice(-WINDOW))
  const right = checks.filter(c => c.ok).length

  const toggle = (w: string) => {
    const next = on.includes(w) ? on.filter(x => x !== w) : ALL_WORDS.filter(x => x === w || on.includes(x))
    if (next.length) setData({ on: next })
  }

  return (
    <main className="screen grown">
      <header><h1>For grown-ups</h1><button onClick={() => { stop(); onExit() }}>Done</button></header>

      <section>
        <h2>Is he reading or guessing?</h2>
        <p className="big">{checks.length ? `${right} of ${checks.length} recent checks right` : 'No checks yet'}</p>
        <p>
          In a check he hears a letter or word and finds it among {CHOICES}, with no hints. Pure guessing gets
          about 1 in {CHOICES}. It counts as known after {NEEDED} of its last {WINDOW} checks are right, on at least two days.
        </p>
      </section>

      <section>
        <h2>Practice</h2>
        <div className="seg">
          {([['both', 'Words and letters'], ['words', 'Words only'], ['letters', 'Letters only']] as [Mode, string][]).map(([m, title]) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setData({ mode: m })}>{title}</button>
          ))}
        </div>
      </section>

      <section>
        <h2>Letters</h2>
        <p>Two at a time, starting with his name. Green means he knows it; outlined means he is learning it.</p>
        <div className="letterlist">
          {LETTERS.map(c => (
            <span key={c} className={itemState(learner, c).known ? 'known' : active.includes(c) ? 'active' : ''}>{c}</span>
          ))}
        </div>
      </section>

      <section>
        <h2>Words</h2>
        <p>Two at a time, from the top. Untick a word to skip it.</p>
        {WORD_GROUPS.map(g => (
          <div key={g.id} className="group">
            <h3>{g.title}</h3>
            {g.words.map(w => {
              const recent = itemState(learner, w).checks.slice(-WINDOW)
              return (
                <label key={w} className={active.includes(w) ? 'active' : ''}>
                  <input type="checkbox" checked={on.includes(w)} onChange={() => toggle(w)} />
                  <b>{w}</b>
                  <span>{on.includes(w) ? status(learner, w, active.includes(w)) : 'Off'}</span>
                  <em>{recent.length ? `${recent.filter(c => c.ok).length} of ${recent.length} checks` : ''}</em>
                </label>
              )
            })}
          </div>
        ))}
      </section>

      <section>
        <h2>Voice</h2>
        <div className="seg">
          {([['nova', 'Female'], ['onyx', 'Male']] as [Voice, string][]).map(([v, name]) => (
            <button key={v} aria-pressed={voice === v} onClick={() => { setData({ voice: v }); void play(clip.teach('STOP')) }}>{name}</button>
          ))}
        </div>
        <div className="seg">
          {([[0.85, 'Slower'], [1, 'Normal'], [1.15, 'Faster']] as [number, string][]).map(([r, name]) => (
            <button key={r} aria-pressed={rate === r} onClick={() => { setData({ rate: r }); void play(clip.teach('STOP')) }}>{name}</button>
          ))}
        </div>
      </section>

      <section>
        <button className="danger" onClick={() => { if (confirm("Erase all of Julian's progress? This cannot be undone.")) resetProgress() }}>
          Erase progress
        </button>
      </section>
    </main>
  )
}
