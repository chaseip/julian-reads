import { describe, expect, it } from 'vitest'
import * as L from './lesson'
import { ALL_WORDS, DEFAULT_ON, isLetter, LETTERS } from './words'

const ON = [...DEFAULT_ON, ...LETTERS]
const fresh = (): L.Learner => ({ words: {}, steps: 0 })
const day = (n: number) => `2026-1-${n}`

// Plays whole lessons; `answer` returns whether he is right on the first tap.
function simulate(days: number, answer: (s: L.Step) => boolean, on = ON) {
  let l = fresh(), checks = 0, right = 0
  const kinds = new Set<string>()
  for (let d = 1; d <= days; d++) {
    let last: string | null = null
    for (let i = 0; i < L.LESSON_STEPS; i++) {
      const s: L.Step = L.nextStep(l, on, last, DEFAULT_ON)!
      if (s.item === last) throw new Error(`${s.item} twice in a row`)
      if (!s.choices.includes(s.item)) throw new Error('answer missing')
      last = s.item
      kinds.add(s.kind)
      const ok = s.kind === 'meet' || answer(s)
      if (s.check) { checks++; if (ok) right++ }
      l = L.record(l, s, ok, day(d))
    }
  }
  return { known: Object.keys(l.words).filter(w => l.words[w].known), checks, right, kinds }
}

describe('steps', () => {
  it('starts by showing one word, then one letter of his name, with nothing to get wrong', () => {
    const a = L.nextStep(fresh(), ON, null)!
    expect(a).toMatchObject({ kind: 'meet', item: 'STOP', choices: ['STOP'] })
    expect(L.nextStep(L.record(fresh(), a, true, day(1)), ON, 'STOP')).toMatchObject({ kind: 'meet', item: 'J' })
  })
  it('works for words only, letters only, one word, and everything known', () => {
    expect(simulate(10, () => true, DEFAULT_ON).known.some(isLetter)).toBe(false)
    expect(simulate(10, () => true, LETTERS).known.every(isLetter)).toBe(true)
    expect(L.nextStep(fresh(), ['STOP'], 'STOP')?.item).toBe('STOP')
    const known = { ...L.newItem(), known: true }
    expect(L.nextStep({ steps: 0, words: { STOP: known, EXIT: known } }, ['STOP', 'EXIT'], 'STOP')).toMatchObject({ kind: 'find', item: 'EXIT' })
  })
})

describe('choices', () => {
  it.each([...ALL_WORDS, ...LETTERS])('%s: enough different choices, same type, no sound-alike letters', i => {
    for (const [n, hard] of [[3, false], [4, true]] as [number, boolean][]) for (let k = 0; k < 20; k++) {
      const c = L.makeChoices(i, n, hard, fresh(), ON)
      expect(new Set(c).size).toBe(n)
      expect(c).toContain(i)
      expect(c.every(x => isLetter(x) === isLetter(i))).toBe(true)
      expect(c.some(x => x !== i && L.soundsAlike(x, i))).toBe(false)
    }
  })
})

describe('progress', () => {
  const at = (level: L.Level, extra = {}): L.Learner => ({ steps: 9, words: { STOP: { ...L.newItem(), level, ...extra } } })
  const find = (check: boolean): L.Step => ({ kind: 'find', item: 'STOP', choices: [], correction: false, check })
  it('gives more help after two misses, and corrections never score', () => {
    const once = L.record(at(2), find(false), false, day(1))
    expect(once.words.STOP.level).toBe(2)
    expect(L.record(once, find(false), false, day(1)).words.STOP.level).toBe(1)
    const l = at(2)
    expect(L.record(l, L.correctionStep('STOP', l, ON), true, day(1))).toBe(l)
  })
  it('needs two days before an item is known, and a later miss undoes it', () => {
    const ok = (d: number, n: number) => Array.from({ length: n }, () => ({ day: day(d), ok: true }))
    expect(L.meetsKnown(ok(1, 6))).toBe(false)
    expect(L.meetsKnown([...ok(1, 3), ...ok(2, 3)])).toBe(true)
    expect(L.record(at(3, { known: true }), find(true), false, day(3)).words.STOP).toMatchObject({ known: false, level: 2 })
  })
})

describe('guessing does not look like reading', () => {
  it('credits almost nothing to a learner who taps at random', () => {
    // Generous to the guesser: he can match by eye and only guesses when he has to know the item.
    const runs = Array.from({ length: 200 }, () => simulate(30, s => s.kind === 'match' || Math.random() < 1 / s.choices.length))
    const known = runs.reduce((a, r) => a + r.known.length, 0) / runs.length
    console.info(`guesser: ${known.toFixed(2)} known after 30 days`)
    expect(known).toBeLessThan(0.75)
  })
  it('moves a learner who recognises them steadily through words and letters', () => {
    const r = simulate(30, () => true)
    console.info(`reader: ${r.known.length} known after 30 days: ${r.known.join(' ')}`)
    expect(r.known.filter(isLetter).length).toBeGreaterThanOrEqual(4)
    expect(r.known.filter(i => !isLetter(i)).length).toBeGreaterThanOrEqual(4)
    expect([...r.kinds].sort()).toEqual(['find', 'match', 'meet', 'sign'])
  })
})
