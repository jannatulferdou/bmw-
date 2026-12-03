import { useEffect, useRef } from 'react'
import { Play, VolumeX } from 'lucide-react'
import { useEngineAudio } from '../hooks/useEngineAudio'

export function SoundExperience() {
  const section = useRef<HTMLElement>(null)
  const sound = useEngineAudio()
  const { stop } = sound
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio <= 0.05) stop()
      },
      { threshold: 0.05 },
    )
    if (section.current) observer.observe(section.current)
    return () => observer.disconnect()
  }, [stop])

  return (
    <section id="sound" className="sound-section section-pad" ref={section}>
      <div className="sound-copy">
        <div className="eyebrow">
          <span className="blue-line" /> THE SOUND LAB
        </div>
        <h2>
          TURN UP
          <br />
          <span>THE FEELING.</span>
        </h2>
        <p>
          Explore how a rising engine note changes the atmosphere. Start the sound, then shape its
          pace.
        </p>
        <p className="fine-print">
          Synthesized engine study. This is an interactive sound demo, not a recording of a BMW
          engine.
        </p>
      </div>
      <div className={`sound-console ${sound.playing ? 'is-playing' : ''}`}>
        <div className="sound-readout">
          <strong>{sound.rpm.toLocaleString('en-US')}</strong>
          <span>RPM / SOUND STUDY</span>
        </div>
        <div className="sound-bars" aria-hidden="true">
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{ height: `${18 + ((i * 37) % 78)}%`, animationDelay: `${i * -0.07}s` }}
            />
          ))}
        </div>
        <label className="range-field">
          Engine speed{' '}
          <input
            aria-label="Engine speed"
            type="range"
            min="800"
            max="7000"
            step="100"
            value={sound.rpm}
            onChange={(event) => sound.setRpm(Number(event.target.value))}
          />
          <span>800 — 7,000 RPM</span>
        </label>
        <label className="range-field">
          Volume{' '}
          <input
            aria-label="Sound volume"
            type="range"
            min="0"
            max="100"
            value={Math.round(sound.volume * 100)}
            onChange={(event) => sound.setVolume(Number(event.target.value) / 100)}
          />
          <span>{Math.round(sound.volume * 100)}%</span>
        </label>
        <button
          className="primary-button"
          disabled={sound.starting}
          onClick={sound.playing ? sound.stop : sound.start}
          aria-pressed={sound.playing}
        >
          {sound.playing ? <VolumeX size={18} /> : <Play size={18} />}
          {sound.starting
            ? 'Starting sound…'
            : sound.playing
              ? 'Stop sound demo'
              : 'Play sound demo'}
        </button>
        <p className="fine-print">Sound stops when you leave this section or switch tabs.</p>
        <p role="status" className="form-message">
          {sound.error}
        </p>
      </div>
    </section>
  )
}
