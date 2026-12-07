import { useCallback, useEffect, useRef } from 'react'

export type Waveform = OscillatorType

export type AudioSettings = {
  muted: boolean
  volume: number
  waveform: Waveform
}

export function useAudioEngine() {
  const contextRef = useRef<AudioContext | null>(null)

  const unlock = useCallback(async () => {
    if (!contextRef.current) {
      if (!window.AudioContext) {
        throw new Error('Web Audio is not available in this browser.')
      }
      contextRef.current = new window.AudioContext()
    }

    if (contextRef.current.state === 'suspended') {
      await contextRef.current.resume()
    }
  }, [])

  const playTone = useCallback((frequency: number, settings: AudioSettings) => {
    const context = contextRef.current
    if (!context || settings.muted || settings.volume <= 0) return

    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    const peak = Math.min(settings.volume, 0.35)

    oscillator.type = settings.waveform
    oscillator.frequency.setValueAtTime(frequency, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.052)
  }, [])

  useEffect(() => {
    return () => {
      if (contextRef.current && contextRef.current.state !== 'closed') {
        void contextRef.current.close()
      }
    }
  }, [])

  return { unlock, playTone }
}
