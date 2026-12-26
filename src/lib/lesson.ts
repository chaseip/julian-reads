// The teaching rules. Pure functions only: no React, no audio, no storage.
//
// Two kinds of step:
//   build - he makes the word from letter tiles. Help fades as `level` rises.
//   check - he hears a word and finds it among four written words, with no hints.
//
// Only checks decide whether a word is known, and the bar is far above what guessing reaches.
import { ALL_WORDS } from './words'

export type Level = 0 | 1 | 2 | 3
// 0: faint letters in the boxes   1: word shown above
// 2: word shown, then hidden      3: heard only

export interface Check { day: string; ok: boolean }

export interface WordState {
  level: Level
  streak: number // clean builds in a row at this level
  checks: Check[] // most recent last
  known: boolean
  lastStep: number // step counter when last practised, so the least recent goes next
  lastKind: 'build' | 'check' | null
}

export type Step =
  | { kind: 'build'; word: string; level: Level; tiles: string[]; correction: boolean }
  | { kind: 'check'; word: string; choices: string[] }

export interface Learner { words: Record<string, WordState>; steps: number }

export const ACTIVE_WORDS = 3
export const CHOICES = 4
export const LESSON_STEPS = 10
export const WINDOW = 6
export const NEEDED = 5
const KEEP_CHECKS = 40

export const newWord = (): WordState =>
  ({ level: 0, streak: 0, checks: [], known: false, lastStep: -1, lastKind: null })

export const wordState = (l: Learner, w: string): WordState => l.words[w] ?? newWord()

export type Rng = () => number

export function shuffle<T>(xs: T[], rng: Rng = Math.random): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function activeWords(l: Learner, on: string[]): string[] {
  return on.filter(w => !wordState(l, w).known).slice(0, ACTIVE_WORDS)
}

// Higher = easier to confuse. Used so checks need real reading, not just "the long one".
export function similarity(a: string, b: string): number {
  const shared = new Set([...a].filter(c => b.includes(c))).size
  return shared + (a[0] === b[0] ? 2 : 0) + (a[a.length - 1] === b[b.length - 1] ? 1 : 0) - Math.abs(a.length - b.length)
}

export function makeTiles(word: string, level: Level, rng: Rng = Math.random): string[] {
  const letters = [...word]
  const total = level <= 1 ? letters.length : Math.max(5, letters.length + (level === 2 ? 1 : 2))
  const extras = shuffle([...'ABCDEFGHIKLMNOPRSTUW'].filter(c => !letters.includes(c)), rng)
  const tiles = [...letters, ...extras.slice(0, total - letters.length)]
  // Never hand him the word already spelled out left to right.
  for (let i = 0; i < 20; i++) {
    const s = shuffle(tiles, rng)
    if (!s.join('').startsWith(word)) return s
  }
  return [...tiles].reverse()
}

export function makeChoices(word: string, l: Learner, on: string[], rng: Rng = Math.random): string[] {
  const others = ALL_WORDS.filter(w => w !== word)
  // Practised words first, so the answer is never simply the only one he has seen before.
  const practised = shuffle(on.filter(w => w !== word && wordState(l, w).lastStep >= 0), rng).slice(0, 2)
  const lookalikes = others
    .filter(w => !practised.includes(w))
    .sort((a, b) => similarity(word, b) - similarity(word, a))
    .slice(0, 4)
  const picks = [...practised, ...shuffle(lookalikes, rng)].slice(0, CHOICES - 1)
  return shuffle([word, ...picks], rng)
}

export const buildStep = (word: string, level: Level, correction = false, rng: Rng = Math.random): Step =>
  ({ kind: 'build', word, level, tiles: makeTiles(word, level, rng), correction })

export function nextStep(l: Learner, on: string[], last: string | null, rng: Rng = Math.random): Step | null {
  const oldestFirst = (ws: string[]) => [...ws].sort((a, b) => wordState(l, a).lastStep - wordState(l, b).lastStep)
  const known = oldestFirst(on.filter(w => wordState(l, w).known))
  const learning = oldestFirst(activeWords(l, on))
  const notLast = (ws: string[]) => ws.find(w => w !== last)

  const review = l.steps % 4 === 3 || learning.length === 0
  const word = (review && notLast(known)) || notLast(learning) || notLast(known) || on[0]
  if (!word) return null

  const s = wordState(l, word)
  if (s.known || (s.level >= 2 && s.lastKind === 'build')) {
    return { kind: 'check', word, choices: makeChoices(word, l, on, rng) }
  }
  return buildStep(word, s.level, false, rng)
}

export function meetsKnown(checks: Check[]): boolean {
  const recent = checks.slice(-WINDOW)
  return recent.length === WINDOW
    && recent.filter(c => c.ok).length >= NEEDED
    && new Set(recent.map(c => c.day)).size >= 2
}

const put = (l: Learner, word: string, s: WordState): Learner =>
  ({ steps: l.steps + 1, words: { ...l.words, [word]: { ...s, lastStep: l.steps } } })

export function recordBuild(l: Learner, word: string, mistakes: number, usedHelp: boolean): Learner {
  const s = wordState(l, word)
  const clean = mistakes === 0 && !usedHelp
  let { level, streak } = s
  if (clean) {
    streak += 1
    if (streak >= 2 && level < 3) { level = (level + 1) as Level; streak = 0 }
  } else {
    streak = 0
    if (mistakes >= 2 && level > 0) level = (level - 1) as Level
  }
  return put(l, word, { ...s, level, streak, lastKind: 'build' })
}

export function recordCheck(l: Learner, word: string, ok: boolean, day: string): Learner {
  const s = wordState(l, word)
  const checks = [...s.checks, { day, ok }].slice(-KEEP_CHECKS)
  // A known word that is missed goes back into practice and has to earn its place again.
  if (s.known && !ok) return put(l, word, { ...s, checks, known: false, level: 2, streak: 0, lastKind: 'check' })
  return put(l, word, { ...s, checks, known: s.known || meetsKnown(checks), lastKind: 'check' })
}
