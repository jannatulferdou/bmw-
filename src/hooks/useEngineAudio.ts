import { useCallback, useEffect, useRef, useState } from 'react'
import { EngineAudio } from '../lib/engineAudio'

export function useEngineAudio() {
  const audio = useRef<EngineAudio | null>(null)
  const [playing, setPlaying] = useState(false)
  const [starting, setStarting] = useState(false)
  const [rpm, setRpm] = useState(1200)
  const [volume, setVolume] = useState(0.35)
  const [error, setError] = useState('')

  const stop = useCallback(() => {
    audio.current?.dispose()
    audio.current = null
    setPlaying(false)
    setStarting(false)
  }, [])

  const start = async () => {
    if (audio.current) return
    setStarting(true)
    setError('')
    try {
      const engine = new EngineAudio()
      audio.current = engine
      await engine.start(rpm, volume)
      if (audio.current === engine) setPlaying(true)
    } catch {
      stop()
      setError('Your browser could not start audio. Try again with sound enabled.')
    } finally {
      setStarting(false)
    }
  }

  useEffect(() => {
    audio.current?.update(rpm, volume)
  }, [rpm, volume])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      audio.current?.dispose()
      audio.current = null
    }
  }, [stop])

  return { playing, starting, rpm, volume, error, setRpm, setVolume, start, stop }
}
