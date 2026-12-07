import { useState } from 'react'
import { SortingVisualizer } from './components/SortingVisualizer'

function App() {
  const [arraySize, setArraySize] = useState(64)

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="AlgoSonic home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>algo<span className="brand-accent">sonic</span></span>
        </a>
        <div className="topbar-right">
          <span className="topbar-label"><span className="live-dot" /> INTERACTIVE LAB</span>
          <span className="version-tag">01 / SORTING</span>
        </div>
      </header>

      <section className="intro">
        <div className="eyebrow"><span className="eyebrow-line" /> LEARN ALGORITHMS BY LISTENING</div>
        <h1>Make the <span>process</span> audible.</h1>
        <p>Every comparison. Every swap. A little more in tune.</p>
      </section>

      <SortingVisualizer arraySize={arraySize} onArraySizeChange={setArraySize} />

      <footer className="footer">
        <span>BUILT FOR THE CURIOUS</span>
        <span>ALGORITHMS, IN A DIFFERENT KEY <span className="footer-note">♫</span></span>
      </footer>
    </main>
  )
}

export default App
