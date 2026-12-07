import { useState } from 'react'
import { useBubbleSortPlayer } from '../hooks/useBubbleSortPlayer'
import type { Waveform } from '../audio/useAudioEngine'

type Props = {
  arraySize: number
  onArraySizeChange: (size: number) => void
}

function PlayIcon() {
  return <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.2c0-.7.8-1.1 1.4-.7l6.3 4.7a1 1 0 0 1 0 1.6l-6.3 4.7c-.6.4-1.4 0-1.4-.8V3.2Z" /></svg>
}

function PauseIcon() {
  return <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 3.2c0-.4.3-.7.7-.7h1.7c.4 0 .7.3.7.7v9.6c0 .4-.3.7-.7.7H4.7c-.4 0-.7-.3-.7-.7V3.2Zm5 0c0-.4.3-.7.7-.7h1.7c.4 0 .7.3.7.7v9.6c0 .4-.3.7-.7.7H9.7c-.4 0-.7-.3-.7-.7V3.2Z" /></svg>
}

function SortingIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 13.2h12M3.3 11V7.2m3.1 3.8V3.8m3.1 7.2V5.4m3.1 5.6V2.8" strokeLinecap="round" /></svg>
}

function ResetIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3.1 5.8A5.4 5.4 0 1 1 2.7 9M3.1 2.8v3.4h3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function StepIcon() {
  return <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3.5 3.2c0-.7.8-1.1 1.4-.7l5.2 4a1 1 0 0 1 0 1.6l-5.2 4c-.6.4-1.4 0-1.4-.8V3.2Zm8.2-.3h1.5v10.2h-1.5V2.9Z" /></svg>
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2.5 7v4h3l4 3V4l-4 3h-3Z" strokeLinejoin="round" />
      {muted ? <path d="m12 7 3.5 4m0-4L12 11" strokeLinecap="round" /> : <path d="M12 6a4.2 4.2 0 0 1 0 6m2-8a7 7 0 0 1 0 10" strokeLinecap="round" />}
    </svg>
  )
}

function formatTime(milliseconds: number) {
  return `${(milliseconds / 1000).toFixed(1)}`
}

export function SortingVisualizer({ arraySize, onArraySizeChange }: Props) {
  const [speed, setSpeed] = useState(1)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.16)
  const [waveform, setWaveform] = useState<Waveform>('sine')
  const player = useBubbleSortPlayer(arraySize, { muted, volume, waveform }, speed)
  const sorted = new Set(player.sortedIndices)
  const active = new Set(player.activeIndices)
  const swapping = new Set(player.swappingIndices)

  const changeArraySize = (value: number) => {
    onArraySizeChange(value)
    player.reset(value)
  }

  const handlePlay = () => {
    void player.play()
  }

  const handleStep = () => {
    void player.stepForward()
  }

  return (
    <>
      <section className="workspace" aria-label="Bubble sort visualizer">
        <div className="toolbar">
          <div className="toolbar-group">
            <span className="mode-chip"><SortingIcon /> Sorting</span>
            <select className="select-control" aria-label="Sorting algorithm" value="bubble" onChange={() => undefined}>
              <option value="bubble">Bubble Sort</option>
            </select>
          </div>
          <div className="toolbar-group">
            <div className="transport-controls">
              <button
                type="button"
                className="primary-button"
                onClick={player.status === 'running' ? player.pause : handlePlay}
                aria-label={player.status === 'running' ? 'Pause sorting' : 'Play sorting'}
              >
                {player.status === 'running' ? <PauseIcon /> : <PlayIcon />}
                {player.status === 'running' ? 'Pause' : player.status === 'complete' ? 'Finished' : 'Play'}
              </button>
              <button type="button" className="step-button" onClick={handleStep} disabled={player.status === 'running' || player.status === 'complete'} aria-label="Step forward" title="Step forward">
                <StepIcon />
              </button>
              <button type="button" className="icon-button" onClick={() => player.reset()} aria-label="Reset array" title="Reset array">
                <ResetIcon />
              </button>
            </div>
            <label className="speed-control">
              <span className="control-label">SPEED</span>
              <input aria-label="Speed" type="range" min="1" max="50" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
              <span className="speed-value">{speed}x</span>
            </label>
          </div>
        </div>

        <div className="visualizer" aria-label="Sorting bars">
          <span className="visualizer-overlay">ARRAY · {player.array.length} ITEMS</span>
          {player.array.map((value, index) => {
            const stateClass = swapping.has(index) ? 'swapping' : active.has(index) ? 'comparing' : sorted.has(index) ? 'sorted' : ''
            return (
              <div
                key={index}
                className={`bar ${stateClass}`}
                style={{ height: `${value}%` }}
                title={`Value: ${value}`}
                role="img"
                aria-label={`Value ${value}${stateClass ? `, ${stateClass}` : ''}`}
              />
            )
          })}
        </div>
        <div className="legend" aria-label="Bar color legend">
          <span className="legend-item"><span className="legend-dot" /> DEFAULT</span>
          <span className="legend-item"><span className="legend-dot comparing" /> COMPARING</span>
          <span className="legend-item"><span className="legend-dot swapping" /> SWAPPING</span>
          <span className="legend-item"><span className="legend-dot sorted" /> SORTED</span>
        </div>

        <div className="stats-row" aria-live="polite">
          <div className="stat">
            <span className="stat-label">COMPARISONS</span>
            <span className="stat-value">{player.comparisons.toLocaleString()}</span>
          </div>
          <div className="stat">
            <span className="stat-label">SWAPS</span>
            <span className="stat-value">{player.swaps.toLocaleString()}</span>
          </div>
          <div className="stat">
            <span className="stat-label">ELAPSED</span>
            <span className="stat-value">{formatTime(player.elapsedMs)}<span className="stat-unit">SEC</span></span>
          </div>
        </div>

        <div className="lower-controls">
          <div className="control-panel">
            <div className="panel-heading">
              <span className="panel-kicker">ARRAY SIZE</span>
              <span className="array-size">{player.array.length} elements</span>
            </div>
            <label className="size-control">
              <input aria-label="Array size" type="range" min="10" max="200" value={arraySize} onChange={(event) => changeArraySize(Number(event.target.value))} />
            </label>
            <div className="size-range"><span>10</span><span>200</span></div>
          </div>
          <div className="sound-panel">
            <div className="panel-heading">
              <span className="panel-kicker">SOUND ENGINE</span>
              <span className="panel-kicker">WEB AUDIO</span>
            </div>
            <div className="audio-control">
              <button type="button" className="mute-button" onClick={() => setMuted((value) => !value)} aria-pressed={muted}>
                <SoundIcon muted={muted} /> {muted ? 'Unmute' : 'Mute'}
              </button>
              <div className="audio-options">
                <label className="volume-control">
                  <SoundIcon muted={false} />
                  <input aria-label="Volume" type="range" min="0" max="0.35" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
                </label>
                <select className="wave-select" aria-label="Waveform" value={waveform} onChange={(event) => setWaveform(event.target.value as Waveform)}>
                  <option value="sine">Sine</option>
                  <option value="square">Square</option>
                  <option value="triangle">Triangle</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="complexity-panel" aria-label="How Bubble Sort works">
        <div className="complexity-copy">
          <span className="info-icon">i</span>
          <div>
            <span className="complexity-label">HOW IT WORKS</span>
            <p>Bubble Sort repeatedly compares neighbors, swapping them when they’re out of order.</p>
          </div>
        </div>
        <span className="complexity-value">O(n²)</span>
      </section>
      {player.audioError && <p className="error-message" role="alert">{player.audioError}</p>}
    </>
  )
}
