import { useSyncExternalStore } from 'react'
import type { Learner } from './lesson'
import { ALL_WORDS, DEFAULT_ON, LETTERS } from './words'

export type Voice = 'nova' | 'onyx'
export type Mode = 'both' | 'words' | 'letters'
export interface Data { learner: Learner; on: string[]; mode: Mode; voice: Voice; rate: number }

// Scores from earlier versions measured other things (guessing, then spelling), so only settings carry over.
const KEY = 'julian-reads-v3'
const OLD_KEY = 'julian-reads-v2'
const fresh = (): Data => ({ learner: { words: {}, steps: 0 }, on: DEFAULT_ON, mode: 'both', voice: 'nova', rate: 1 })

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...fresh(), ...JSON.parse(raw) }
    const old = JSON.parse(localStorage.getItem(OLD_KEY) ?? 'null')
    if (old) {
      const { voice, rate, on } = { ...fresh(), ...old }
      return { ...fresh(), voice, rate, on: ALL_WORDS.filter(w => on.includes(w)) }
    }
  } catch { /* unreadable storage: start fresh */ }
  return fresh()
}

let data = load()
const listeners = new Set<() => void>()

export const getData = () => data

export function setData(patch: Partial<Data>) {
  data = { ...data, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage full or blocked */ }
  listeners.forEach(l => l())
}

// What he is working on now, in teaching order.
export const practising = (d: Data): string[] =>
  [...(d.mode === 'letters' ? [] : d.on), ...(d.mode === 'words' ? [] : LETTERS)]

export const resetProgress = () => setData({ learner: fresh().learner })

export function useData(): Data {
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l) } }, getData)
}

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
