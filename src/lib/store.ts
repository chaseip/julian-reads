import { useSyncExternalStore } from 'react'
import type { Learner } from './lesson'
import { DEFAULT_ON } from './words'

export type Voice = 'nova' | 'onyx'
export interface Data { learner: Learner; on: string[]; voice: Voice; rate: number }

// A new key: scores from the old version were inflated by guessing, so they are not carried over.
const KEY = 'julian-reads-v2'
const fresh = (): Data => ({ learner: { words: {}, steps: 0 }, on: DEFAULT_ON, voice: 'nova', rate: 1 })

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...fresh(), ...JSON.parse(raw) }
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

export const resetProgress = () => setData({ learner: fresh().learner })

export function useData(): Data {
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l) } }, getData)
}

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
