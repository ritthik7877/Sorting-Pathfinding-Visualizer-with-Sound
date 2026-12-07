# AlgoSonic

AlgoSonic is an interactive sorting and pathfinding visualizer designed to make algorithm steps audible. This first build is the initial vertical slice: Bubble Sort, its live visualization and counters, and synthesized sound using the Web Audio API.

## Features in this build

- Bubble Sort with animated compare, swap, and sorted states
- Adjustable array size (10–200), playback speed (1×–50×), step, pause, and reset controls
- Live comparison, swap, and elapsed-time counters
- Per-step tones mapped to bar values, with mute, volume, and sine/square/triangle controls
- Dark, responsive interface and a short algorithm complexity guide
- No backend or audio dependencies

## Setup

Requirements: Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Create a static production build with:

```sh
npm run build
```

The generated site is in `dist/` and can be deployed to any static hosting provider.

## Generator-based design

The Bubble Sort implementation in `src/algorithms/sortingSteps.ts` is a generator that yields typed `compare`, `swap`, `sorted`, and `complete` steps. The player hook in `src/hooks/useBubbleSortPlayer.ts` consumes one step at a time, updates the visual state and counters, and schedules playback according to the selected speed. The audio engine in `src/audio/useAudioEngine.ts` is kept independent: it lazily creates an `AudioContext` after the user starts or steps the visualization, then uses a short `OscillatorNode`/`GainNode` envelope for each compare or swap.

This separation lets future sorting and pathfinding generators reuse the same player and sound foundations without mixing algorithm logic into the UI.
