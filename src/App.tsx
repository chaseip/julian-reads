import { useState } from 'react'
import { clip, play } from './lib/audio'
import { GrownUps } from './screens/GrownUps'
import { Lesson } from './screens/Lesson'

export default function App() {
  const [screen, setScreen] = useState<'home' | 'hello' | 'lesson' | 'grown'>('home')

  // The greeting plays inside this tap, which is also what lets iPad Safari play sound afterwards.
  const start = () => {
    if (screen !== 'home') return
    setScreen('hello')
    void play(clip.hello).then(() => setScreen('lesson'))
  }

  if (screen === 'lesson') return <Lesson onExit={() => setScreen('home')} />
  if (screen === 'grown') return <GrownUps onExit={() => setScreen('home')} />
  return (
    <main className="screen start">
      <button className={`play ${screen === 'hello' ? 'going' : ''}`} onClick={start}>
        <span>Julian</span>
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff" /><path d="M39 27l36 23-36 23z" fill="#1c6b3c" /></svg>
      </button>
      <button className="grown-link" onClick={() => screen === 'home' && setScreen('grown')}>Grown-ups</button>
    </main>
  )
}
