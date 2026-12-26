// The teaching rules. Pure functions only: no React, no audio, no storage.
//
// Nothing here asks him to spell. An item is a letter or a sight word, and he learns to recognise it:
//   meet  - one item on the screen. He hears it and taps it. He cannot get it wrong.
//   match - the item is shown; he taps the same one below. Needs looking, not reading.
//   find  - he only hears it, and picks it out from 3, later 4.
//   sign  - he hears it and picks out the real sign.
//
// Only a find among 4 is a check, and only checks decide whether an item is known.
import { ALL_WORDS, isLetter, LETTERS } from './words'

export type Level = 0 | 1 | 2 | 3
// 0 meet   1 match   2 find among 3 that look different   3 find among 4 that look alike

export interface Check { day: string; ok: boolean }
export type Kind = 'meet' | 'match' | 'find' | 'sign'

export interface ItemState {
  level: Level
  streak: number // right first time in a row at this level
  misses: number // wrong in a row at this level
  checks: Check[] // most recent last
  known: boolean
  lastStep: number // step counter when last practised, so the least recent goes next
  lastKind: Kind | null
}

export interface Step { kind: Kind; item: string; choices: string[]; correction: boolean; check: boolean }
export interface Learner { words: Record<string, ItemState>; steps: number }

export const ACTIVE = 2 // new words at a time, and new letters at a time
export const CHOICES = 4
export const LESSON_STEPS = 10
export const WINDOW = 6
export const NEEDED = 5
const KEEP_CHECKS = 40
const TO_LEVEL_UP = [1, 2, 3] // right first time in a row, by level

export const newItem = (): ItemState =>
  ({ level: 0, streak: 0, misses: 0, checks: [], known: false, lastStep: -1, lastKind: null })

export const itemState = (l: Learner, i: string): ItemState => l.words[i] ?? newItem()

export type Rng = () => number

export function shuffle<T>(xs: T[], rng: Rng = Math.random): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function activeItems(l: Learner, on: string[]): string[] {
  const fresh = on.filter(i => !itemState(l, i).known)
  return [...fresh.filter(i => !isLetter(i)).slice(0, ACTIVE), ...fresh.filter(isLetter).slice(0, ACTIVE)]
}

const LOOK_ALIKE = ['OCGDU', 'PRBD', 'MNWH', 'ELTI', 'XYKAW', 'JULI', 'SCGB']
const SOUND_ALIKE = ['BCDEGPT', 'AHJK', 'IY', 'MN', 'SX', 'UW']
const together = (groups: string[], a: string, b: string) => groups.some(g => g.includes(a) && g.includes(b))
export const soundsAlike = (a: string, b: string) => isLetter(a) && isLetter(b) && together(SOUND_ALIKE, a, b)

// Higher = easier to mix up by eye.
export function similarity(a: string, b: string): number {
  if (isLetter(a)) return together(LOOK_ALIKE, a, b) ? 1 : 0
  const shared = new Set([...a].filter(c => b.includes(c))).size
  return shared + (a[0] === b[0] ? 2 : 0) + (a[a.length - 1] === b[b.length - 1] ? 1 : 0) - Math.abs(a.length - b.length)
}

// Easy: things that look different. Hard: things that look alike, so he has to look at the whole word.
export function makeChoices(item: string, count: number, hard: boolean, l: Learner, on: string[], rng: Rng = Math.random): string[] {
  // Letters whose names sound alike are never offered together: a miss should mean "didn't know", not "didn't hear".
  const pool = (isLetter(item) ? LETTERS : ALL_WORDS).filter(x => x !== item && !soundsAlike(item, x))
  const ranked = shuffle(pool, rng).sort((a, b) => (similarity(item, b) - similarity(item, a)) * (hard ? 1 : -1))
  const near = ranked.slice(0, hard ? 4 : 8)
  // One he has already practised, so the answer is not simply the only one he has seen before.
  const seen = shuffle((hard ? pool : near).filter(x => on.includes(x) && itemState(l, x).lastStep >= 0), rng).slice(0, 1)
  const rest = shuffle(near.filter(x => !seen.includes(x)), rng)
  return shuffle([item, ...[...seen, ...rest].slice(0, count - 1)], rng)
}

const step = (kind: Kind, item: string, choices: string[], correction = false, check = false): Step =>
  ({ kind, item, choices, correction, check })

// After a miss he matches the same item with it in view: a guess leads to teaching, not a prize.
export const correctionStep = (item: string, l: Learner, on: string[], rng: Rng = Math.random): Step =>
  step('match', item, makeChoices(item, 3, false, l, on, rng), true)

export function nextStep(l: Learner, on: string[], last: string | null, signs: string[] = [], rng: Rng = Math.random): Step | null {
  // Letters and words take turns.
  const wantLetter = l.steps % 2 === 1
  const turn = on.filter(i => isLetter(i) === wantLetter)
  const pool = turn.some(i => i !== last) ? turn : on
  const oldestFirst = (xs: string[]) => [...xs].sort((a, b) => itemState(l, a).lastStep - itemState(l, b).lastStep)
  const known = oldestFirst(pool.filter(i => itemState(l, i).known))
  const learning = oldestFirst(activeItems(l, pool))
  const notLast = (xs: string[]) => xs.find(i => i !== last)

  const review = Math.floor(l.steps / 2) % 3 === 2
  const item = (review && notLast(known)) || notLast(learning) || notLast(known) || on[0]
  if (!item) return null

  const s = itemState(l, item)
  if (!s.known && s.level === 0) return step('meet', item, [item])
  if (!s.known && s.level === 1) return step('match', item, makeChoices(item, 3, false, l, on, rng))
  if (!s.known && s.level === 2) return step('find', item, makeChoices(item, 3, false, l, on, rng))
  if (signs.includes(item) && s.lastKind === 'find') {
    const others = shuffle(signs.filter(x => x !== item), rng).slice(0, CHOICES - 1)
    return step('sign', item, shuffle([item, ...others], rng))
  }
  return step('find', item, makeChoices(item, CHOICES, true, l, on, rng), false, true)
}

export function meetsKnown(checks: Check[]): boolean {
  const recent = checks.slice(-WINDOW)
  return recent.length === WINDOW
    && recent.filter(c => c.ok).length >= NEEDED
    && new Set(recent.map(c => c.day)).size >= 2
}

// `ok` means right on the first tap.
export function record(l: Learner, s: Step, ok: boolean, day: string): Learner {
  if (s.correction) return l
  const st = itemState(l, s.item)
  let { level, streak, misses, checks, known } = st
  if (s.check) checks = [...checks, { day, ok }].slice(-KEEP_CHECKS)
  if (s.kind !== 'sign') {
    streak = ok ? streak + 1 : 0
    misses = ok ? 0 : misses + 1
    if (level < 3 && streak >= TO_LEVEL_UP[level]) { level = (level + 1) as Level; streak = 0 }
    if (misses >= 2 && level > 1) { level = (level - 1) as Level; misses = 0; streak = 0 }
  }
  // A known item that is missed goes back into practice and has to earn its place again.
  if (s.check) {
    if (known && !ok) { known = false; level = 2; streak = 0; misses = 0 }
    else known = known || meetsKnown(checks)
  }
  return {
    steps: l.steps + 1,
    words: { ...l.words, [s.item]: { level, streak, misses, checks, known, lastStep: l.steps, lastKind: s.kind } },
  }
}
