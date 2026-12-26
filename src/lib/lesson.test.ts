import { describe, expect, it } from 'vitest'
import * as L from './lesson'
import { ALL_WORDS, DEFAULT_ON } from './words'

const fresh = (): L.Learner => ({ words: {}, steps: 0 })
const day = (n: number) => `2026-1-${n}`

// Plays whole lessons with a given learner and returns what the app ends up believing.
function simulate(days: number, build: () => number, check: () => boolean) {
  let l = fresh(), checks = 0, right = 0
  for (let d = 1; d <= days; d++) {
    let last: string | null = null
    for (let i = 0; i < L.LESSON_STEPS; i++) {
      const s: L.Step = L.nextStep(l, DEFAULT_ON, last)!
      last = s.word
      if (s.kind === 'build') l = L.recordBuild(l, s.word, build(), false)
      else { const ok = check(); checks++; if (ok) right++; l = L.recordCheck(l, s.word, ok, day(d)) }
    }
  }
  return { known: Object.values(l.words).filter(w => w.known).length, checks, right }
}

describe('steps', () => {
  it('starts with one of three words, with the most help', () => {
    const s = L.nextStep(fresh(), DEFAULT_ON, null)!
    expect(s).toMatchObject({ kind: 'build', word: 'STOP', level: 0 })
    expect(L.activeWords(fresh(), DEFAULT_ON)).toHaveLength(3)
  })
  it('never repeats a word back to back', () => {
    let l = fresh(), last: string | null = null
    for (let i = 0; i < 200; i++) {
      const s: L.Step = L.nextStep(l, DEFAULT_ON, last)!
      expect(s.word).not.toBe(last)
      last = s.word
      l = s.kind === 'build' ? L.recordBuild(l, s.word, 0, false) : L.recordCheck(l, s.word, true, day(1 + i % 9))
    }
  })
  it('still works with a single word, and with every word known', () => {
    expect(L.nextStep(fresh(), ['STOP'], 'STOP')?.word).toBe('STOP')
    const known = { ...L.newWord(), known: true }
    expect(L.nextStep({ steps: 0, words: { STOP: known, EXIT: known } }, ['STOP', 'EXIT'], 'STOP'))
      .toMatchObject({ kind: 'check', word: 'EXIT' })
  })
})

describe('tiles and choices', () => {
  it.each(ALL_WORDS)('%s can always be built and is never pre-spelled', w => {
    for (const level of [0, 1, 2, 3] as L.Level[]) for (let i = 0; i < 20; i++) {
      const t = L.makeTiles(w, level)
      for (const c of w) expect(t.filter(x => x === c)).toHaveLength([...w].filter(x => x === c).length)
      expect(t.join('').startsWith(w)).toBe(false)
      if (level >= 2) expect(t.length).toBeGreaterThanOrEqual(5)
    }
  })
  it.each(ALL_WORDS)('%s gets four different choices including itself', w => {
    const c = L.makeChoices(w, fresh(), DEFAULT_ON)
    expect(new Set(c).size).toBe(4)
    expect(c).toContain(w)
  })
})

describe('progress', () => {
  it('fades help after two clean builds and restores it after mistakes', () => {
    let l = L.recordBuild(L.recordBuild(fresh(), 'STOP', 0, false), 'STOP', 0, false)
    expect(l.words.STOP.level).toBe(1)
    expect(L.recordBuild(l, 'STOP', 2, false).words.STOP.level).toBe(0)
    l = L.recordBuild(l, 'STOP', 0, true) // peeking is allowed but does not count
    expect(l.words.STOP).toMatchObject({ level: 1, streak: 0 })
  })
  it('needs two days before a word is known, and a later miss undoes it', () => {
    const ok = (d: number, n: number) => Array.from({ length: n }, () => ({ day: day(d), ok: true }))
    expect(L.meetsKnown(ok(1, 6))).toBe(false)
    expect(L.meetsKnown([...ok(1, 3), ...ok(2, 3)])).toBe(true)
    const l = { steps: 9, words: { STOP: { ...L.newWord(), known: true, level: 3 as const } } }
    expect(L.recordCheck(l, 'STOP', false, day(3)).words.STOP).toMatchObject({ known: false, level: 2 })
  })
})

describe('guessing does not look like reading', () => {
  it('credits almost nothing to a learner who guesses on every check', () => {
    // Generous to the guesser: every build is clean, so he reaches as many checks as possible.
    const runs = Array.from({ length: 200 }, () => simulate(30, () => 0, () => Math.random() < 1 / L.CHOICES))
    const rate = runs.reduce((a, r) => a + r.right, 0) / runs.reduce((a, r) => a + r.checks, 0)
    const known = runs.reduce((a, r) => a + r.known, 0) / runs.length
    console.info(`guesser: ${(rate * 100).toFixed(0)}% of checks right, ${known.toFixed(2)} words known after 30 days`)
    expect(rate).toBeLessThan(0.3)
    expect(known).toBeLessThan(0.75)
  })
  it('moves a learner who can read steadily through the words', () => {
    expect(simulate(30, () => 0, () => true).known).toBeGreaterThanOrEqual(9)
  })
})
