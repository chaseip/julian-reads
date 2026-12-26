// One shared <audio> element plays everything. iPad Safari only allows sound from an element
// that was first started by a tap, and play() must run in the tap itself with no await before it.
import { getData } from './store'
import { isLetter } from './words'

export const clip = {
  word: (w: string) => `word/${w}`,
  teach: (w: string) => `teach/${w}`,
  meaning: (w: string) => `meaning/${w}`,
  letter: (c: string) => `letter/${c}`,
  hello: 'say/hello',
  great: 'say/great',
  solo: 'say/solo',
}

// The same moments for a letter or a word.
export const intro = (item: string) => isLetter(item) ? clip.letter(item) : clip.teach(item)
export const name = (item: string) => isLetter(item) ? clip.letter(item) : clip.word(item)
export const reward = (item: string) => isLetter(item) ? clip.letter(item) : clip.meaning(item)

const MAX_MS = 7000 // a stalled download must never freeze the lesson

let el: HTMLAudioElement | null = null
let settle: ((finished: boolean) => void) | null = null

// Resolves true when the clip ends (or can't play), false if something else replaced it.
export function play(name: string): Promise<boolean> {
  settle?.(false)
  const a = (el ??= new Audio())
  const { voice, rate } = getData()
  return new Promise(resolve => {
    const done = (finished: boolean) => {
      if (settle !== done) return
      settle = null
      clearTimeout(timer)
      a.onended = a.onerror = null
      resolve(finished)
    }
    settle = done
    const timer = setTimeout(() => done(true), MAX_MS)
    a.onended = () => done(true)
    a.onerror = () => done(true)
    a.src = `/audio/v2/${voice}/${name}.mp3`
    a.defaultPlaybackRate = a.playbackRate = rate
    a.play().catch(() => done(true))
  })
}

export function stop() {
  settle?.(false)
  el?.pause()
}

export function preload(names: string[]) {
  for (const n of names) void fetch(`/audio/v2/${getData().voice}/${n}.mp3`).catch(() => {})
}
