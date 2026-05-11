import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const [celebrating, setCelebrating] = useState(false)
  const [milestoneLabel, setMilestoneLabel] = useState('')
  const [confetti, setConfetti] = useState([])
  const celebrationTimer = useRef(null)
  const confettiTimer = useRef(null)
  const audioContextRef = useRef(null)

  useEffect(() => {
    return () => {
      clearTimeout(celebrationTimer.current)
      clearTimeout(confettiTimer.current)

      if (
        audioContextRef.current &&
        typeof audioContextRef.current.close === 'function' &&
        audioContextRef.current.state !== 'closed'
      ) {
        audioContextRef.current.close().catch(() => {})
      }
    }
  }, [])

  const getAudioContext = () => {
    if (typeof window === 'undefined') {
      return null
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext

    if (!AudioContextClass) {
      return null
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextClass()
    }

    const audioContext = audioContextRef.current

    if (audioContext.state === 'suspended') {
      audioContext.resume()
    }

    return audioContext
  }

  const playClickSound = (clickNumber) => {
    const audioContext = getAudioContext()

    if (!audioContext) {
      return
    }

    const clickSounds = [
      { type: 'triangle', start: 420, end: 660, gain: 0.075, duration: 0.1 },
      { type: 'square', start: 520, end: 820, gain: 0.055, duration: 0.08 },
      { type: 'sine', start: 610, end: 900, gain: 0.085, duration: 0.07 },
      { type: 'sawtooth', start: 340, end: 540, gain: 0.065, duration: 0.11 },
    ]
    const sound = clickSounds[(clickNumber - 1) % 4]
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    const startTime = audioContext.currentTime

    oscillator.type = sound.type
    oscillator.frequency.setValueAtTime(sound.start, startTime)
    oscillator.frequency.exponentialRampToValueAtTime(
      sound.end,
      startTime + sound.duration * 0.6,
    )

    gainNode.gain.setValueAtTime(0.0001, startTime)
    gainNode.gain.exponentialRampToValueAtTime(sound.gain, startTime + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + sound.duration)

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.start(startTime)
    oscillator.stop(startTime + sound.duration)
  }

  const playMilestoneSound = () => {
    const audioContext = getAudioContext()

    if (!audioContext) {
      return
    }

    const startTime = audioContext.currentTime + 0.04
    const notes = [784, 988, 1174]

    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      const noteStart = startTime + index * 0.12
      const noteEnd = noteStart + 0.24

      oscillator.type = 'triangle'
      oscillator.frequency.setValueAtTime(frequency, noteStart)
      oscillator.frequency.linearRampToValueAtTime(frequency * 1.03, noteEnd)

      gainNode.gain.setValueAtTime(0.0001, noteStart)
      gainNode.gain.exponentialRampToValueAtTime(0.12, noteStart + 0.03)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, noteEnd)

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.start(noteStart)
      oscillator.stop(noteEnd)
    })

    ;[1046, 1318, 1568].forEach((frequency) => {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      const chordStart = startTime + 0.3
      const chordEnd = chordStart + 0.5

      oscillator.type = 'sawtooth'
      oscillator.frequency.setValueAtTime(frequency, chordStart)
      oscillator.frequency.linearRampToValueAtTime(frequency * 1.02, chordEnd)

      gainNode.gain.setValueAtTime(0.0001, chordStart)
      gainNode.gain.exponentialRampToValueAtTime(0.08, chordStart + 0.04)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, chordEnd)

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.start(chordStart)
      oscillator.stop(chordEnd)
    })
  }

  const handleClick = () => {
    const nextCount = count + 1
    const colors = ['#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#fb7185']

    playClickSound(nextCount)
    setCount(nextCount)

    if (nextCount < 100) {
      return
    }

    const step = 10 ** (String(nextCount).length - 1)
    const hitMilestone = nextCount % step === 0

    if (!hitMilestone) {
      return
    }

    clearTimeout(celebrationTimer.current)
    clearTimeout(confettiTimer.current)

    playMilestoneSound()
    setCelebrating(true)
    setMilestoneLabel(`Milestone ${nextCount.toLocaleString()}!`)
    setConfetti(
      Array.from({ length: 28 }, (_, index) => ({
        id: `${nextCount}-${index}`,
        color: colors[index % colors.length],
        left: Math.random() * 100,
        drift: `${Math.round((Math.random() - 0.5) * 240)}px`,
        rotate: `${Math.round(Math.random() * 360)}deg`,
        delay: `${(Math.random() * 0.18).toFixed(2)}s`,
        duration: `${(1.8 + Math.random() * 0.8).toFixed(2)}s`,
      })),
    )

    celebrationTimer.current = setTimeout(() => {
      setCelebrating(false)
    }, 1800)

    confettiTimer.current = setTimeout(() => {
      setConfetti([])
      setMilestoneLabel('')
    }, 2600)
  }

  return (
    <main className={`app ${celebrating ? 'app-celebrating' : ''}`}>
      <div className={`counter-card ${celebrating ? 'celebrating' : ''}`}>
        {confetti.length > 0 && (
          <div className="confetti" aria-hidden="true">
            {confetti.map((piece) => (
              <span
                key={piece.id}
                className="confetti-piece"
                style={{
                  '--left': `${piece.left}%`,
                  '--drift': piece.drift,
                  '--rotate': piece.rotate,
                  '--delay': piece.delay,
                  '--duration': piece.duration,
                  '--color': piece.color,
                }}
              />
            ))}
          </div>
        )}

        {celebrating && <div className="burst-ring" aria-hidden="true" />}

        <p className="eyebrow">Milestone Clicker</p>
        <h1 className={`count ${celebrating ? 'count-pop' : ''}`}>
          {count.toLocaleString()}
        </h1>
        <button
          className={`button ${celebrating ? 'button-celebrating' : ''}`}
          onClick={handleClick}
        >
          Click me
        </button>
        <p className={`status ${milestoneLabel ? 'status-visible' : ''}`}>
          {milestoneLabel || 'Big celebrations start at 100, 200, 1,000, 2,000, and beyond.'}
        </p>
      </div>
    </main>
  )
}

export default App
