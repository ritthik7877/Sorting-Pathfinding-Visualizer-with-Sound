import { useCallback, useEffect, useRef, useState } from 'react'
import { bubbleSort, type SortingStep } from '../algorithms/sortingSteps'
import { useAudioEngine, type AudioSettings } from '../audio/useAudioEngine'

export type PlaybackStatus = 'idle' | 'running' | 'paused' | 'complete'

function createArray(size: number) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 88) + 12)
}

export function useBubbleSortPlayer(size: number, audioSettings: AudioSettings, speed: number) {
  const initialArray = useRef(createArray(size))
  const [array, setArray] = useState(initialArray.current)
  const arrayRef = useRef(array)
  const iteratorRef = useRef<Generator<SortingStep> | null>(null)
  const [activeIndices, setActiveIndices] = useState<number[]>([])
  const [swappingIndices, setSwappingIndices] = useState<number[]>([])
  const [sortedIndices, setSortedIndices] = useState<number[]>([])
  const [comparisons, setComparisons] = useState(0)
  const [swaps, setSwaps] = useState(0)
  const [status, setStatus] = useState<PlaybackStatus>('idle')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [audioError, setAudioError] = useState<string | null>(null)
  const elapsedRef = useRef(0)
  const startedAtRef = useRef(0)
  const audioSettingsRef = useRef(audioSettings)
  const audio = useAudioEngine()

  audioSettingsRef.current = audioSettings

  const finishClock = useCallback(() => {
    if (startedAtRef.current) {
      elapsedRef.current += Date.now() - startedAtRef.current
      startedAtRef.current = 0
      setElapsedMs(elapsedRef.current)
    }
  }, [])

  const advance = useCallback(() => {
    const iterator = iteratorRef.current
    if (!iterator) return

    const result = iterator.next()
    if (result.done || result.value.type === 'complete') {
      iteratorRef.current = null
      setSortedIndices(arrayRef.current.map((_, index) => index))
      setActiveIndices([])
      setSwappingIndices([])
      finishClock()
      setStatus('complete')
      return
    }

    const step = result.value
    if (step.type === 'compare') {
      setComparisons((count) => count + 1)
      setActiveIndices(step.indices)
      setSwappingIndices([])
      const value = arrayRef.current[step.indices[0]]
      if (value !== undefined) {
        audio.playTone(200 + (value / 100) * 1000, audioSettingsRef.current)
      }
    } else if (step.type === 'swap') {
      const [left, right] = step.indices
      const next = [...arrayRef.current]
      ;[next[left], next[right]] = [next[right], next[left]]
      arrayRef.current = next
      setArray(next)
      setSwaps((count) => count + 1)
      setActiveIndices([])
      setSwappingIndices(step.indices)
      const value = next[left]
      if (value !== undefined) {
        audio.playTone(200 + (value / 100) * 1000, audioSettingsRef.current)
      }
    } else if (step.type === 'sorted') {
      setSortedIndices((indices) => [...indices, ...step.indices])
      setActiveIndices([])
      setSwappingIndices([])
    }
  }, [audio.playTone, finishClock])

  const play = useCallback(async () => {
    if (status === 'complete') return
    try {
      await audio.unlock()
      setAudioError(null)
      if (!iteratorRef.current) {
        iteratorRef.current = bubbleSort(arrayRef.current)
      }
      if (!startedAtRef.current) startedAtRef.current = Date.now()
      setStatus('running')
    } catch (error) {
      setAudioError(error instanceof Error ? error.message : String(error))
    }
  }, [audio.unlock, status])

  const pause = useCallback(() => {
    finishClock()
    setStatus('paused')
  }, [finishClock])

  const stepForward = useCallback(async () => {
    if (status === 'running' || status === 'complete') return
    try {
      await audio.unlock()
      setAudioError(null)
      if (!iteratorRef.current) {
        iteratorRef.current = bubbleSort(arrayRef.current)
      }
      advance()
    } catch (error) {
      setAudioError(error instanceof Error ? error.message : String(error))
    }
  }, [advance, audio.unlock, status])

  const reset = useCallback((nextSize = size) => {
    const next = createArray(nextSize)
    arrayRef.current = next
    iteratorRef.current = null
    setArray(next)
    setActiveIndices([])
    setSwappingIndices([])
    setSortedIndices([])
    setComparisons(0)
    setSwaps(0)
    elapsedRef.current = 0
    startedAtRef.current = 0
    setElapsedMs(0)
    setAudioError(null)
    setStatus('idle')
  }, [size])

  useEffect(() => {
    if (status !== 'running') return

    const delay = Math.max(4, 80 / speed)
    const timeout = window.setTimeout(advance, delay)
    return () => window.clearTimeout(timeout)
  }, [advance, speed, status, comparisons, swaps, sortedIndices])

  useEffect(() => {
    if (status !== 'running') return

    const interval = window.setInterval(() => {
      setElapsedMs(elapsedRef.current + Date.now() - startedAtRef.current)
    }, 100)
    return () => window.clearInterval(interval)
  }, [status])

  return {
    array,
    activeIndices,
    swappingIndices,
    sortedIndices,
    comparisons,
    swaps,
    status,
    elapsedMs,
    audioError,
    play,
    pause,
    stepForward,
    reset,
  }
}
