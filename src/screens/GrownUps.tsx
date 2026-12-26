import { play, clip, stop } from '../lib/audio'
import { activeWords, CHOICES, NEEDED, WINDOW, wordState, type Learner } from '../lib/lesson'
import { resetProgress, setData, useData, type Voice } from '../lib/store'
import { WORD_GROUPS, ALL_WORDS } from '../lib/words'

const HELP = ['Tracing over letters', 'Copying the word', 'Building after a look', 'Building from sound only']

function status(l: Learner, w: string, active: boolean) {
  const s = wordState(l, w)
  if (s.known) return 'Knows it'
  if (s.lastStep < 0) return active ? 'Up next' : 'Not started'
  return HELP[s.level]
}

export function GrownUps({ onExit }: { onExit: () => void }) {
  const { learner, on, voice, rate } = useData()
  const active = activeWords(learner, on)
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
          In a check he hears a word and finds it among {CHOICES} written words, with no hints. Pure guessing gets
          about 1 in {CHOICES}. A word counts as known after {NEEDED} of its last {WINDOW} checks are right, on at least two days.
        </p>
      </section>

      <section>
        <h2>Words</h2>
        <p>He works on three at a time, from the top. Untick a word to skip it.</p>
        {WORD_GROUPS.map(g => (
          <div key={g.id} className="group">
            <h3>{g.title}</h3>
            {g.words.map(w => {
              const recent = wordState(learner, w).checks.slice(-WINDOW)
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
