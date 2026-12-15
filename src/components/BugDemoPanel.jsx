import { useState } from 'react'
import { ORIGINAL_BUGGY_CODE } from '../reference/originalBuggyCheckIn'

/**
 * BugDemoPanel
 * Safe, isolated educational demonstration of the original state-management bugs.
 * Never mounts the render-time `setCount(0)` infinite loop.
 */
function BugDemoPanel() {
  // Isolated state for Demo 1: Stale-state counter
  const [staleCount, setStaleCount] = useState(0)
  const [staleClicks, setStaleClicks] = useState(0)

  // Isolated state for Demo 2: Direct array mutation with same reference
  const [mutatedNames, setMutatedNames] = useState([])
  const [demoInput, setDemoInput] = useState('')
  const [mutationAttempts, setMutationAttempts] = useState(0)

  function handleBuggyAddTwo() {
    // Both calls read the same `staleCount` snapshot from this render
    setStaleCount(staleCount + 1)
    setStaleCount(staleCount + 1)
    setStaleClicks((prev) => prev + 1)
  }

  function handleBuggyAddName(event) {
    event.preventDefault()
    const trimmed = demoInput.trim()
    if (!trimmed) return

    // Bug: mutates the existing array in-place and passes the same reference
    mutatedNames.push(trimmed)
    setMutatedNames(mutatedNames)

    // Note: we only update `mutationAttempts` so the user can see how many times
    // `push()` ran while `mutatedNames` was NOT re-rendered by `setMutatedNames(mutatedNames)`.
    // Wait: updating another state *would* trigger a re-render of this component,
    // which would accidentally show the mutated array!
    // To keep Demo 2 100% authentic, we do NOT call any other state setter here.
  }

  function handleCheckActualArray() {
    setMutationAttempts(mutatedNames.length)
  }

  function handleResetDemos() {
    setStaleCount(0)
    setStaleClicks(0)
    setMutatedNames([])
    setDemoInput('')
    setMutationAttempts(0)
  }

  return (
    <div className="bug-lab" aria-labelledby="bug-lab-heading">
      <div className="card bug-banner">
        <div className="row-between">
          <div>
            <h2 id="bug-lab-heading">Original Bug Lab (Safe Demonstration)</h2>
            <p className="card-subtitle">
              Safely observe the stale-state and array-mutation bugs without freezing the browser.
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleResetDemos}>
            Reset Demos
          </button>
        </div>
      </div>

      <div className="demo-grid">
        {/* Demo 1: Stale State Counter */}
        <section className="card bug-card" aria-labelledby="demo-stale-heading">
          <span className="bug-tag">Bug 1: Stale State Snapshot</span>
          <h3 id="demo-stale-heading">+2 Button Increments by Only +1</h3>
          <p className="demo-desc">
            Calling <code>setCount(count + 1)</code> twice in one handler reads the same{' '}
            <code>count</code> snapshot twice.
          </p>

          <div className="counter-display bug-display">
            <span className="counter-label">Buggy Total (Clicks: {staleClicks})</span>
            <p className="counter-value bug-value" data-testid="buggy-count">
              {staleCount}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-danger"
            onClick={handleBuggyAddTwo}
          >
            +2 saplings (Buggy)
          </button>

          {staleClicks > 0 && (
            <p className="feedback feedback-error">
              Expected {staleClicks * 2}, but got {staleCount} because both updates read the same
              stale snapshot.
            </p>
          )}

          <div className="fix-callout">
            <strong>Corrected Functional Update:</strong>
            <code>setCount((prevCount) =&gt; prevCount + 2)</code>
          </div>
        </section>

        {/* Demo 2: Direct Array Mutation */}
        <section className="card bug-card" aria-labelledby="demo-mutation-heading">
          <span className="bug-tag">Bugs 2 &amp; 3: Array Mutation + Same Reference</span>
          <h3 id="demo-mutation-heading">names.push() Does Not Trigger Re-render</h3>
          <p className="demo-desc">
            Calling <code>names.push(name)</code> and <code>setNames(names)</code> passes the exact
            same array reference, so <code>Object.is(prev, next)</code> is <code>true</code> and
            React skips re-rendering.
          </p>

          <form className="checkin-form" onSubmit={handleBuggyAddName}>
            <div className="input-row">
              <input
                type="text"
                className="text-input"
                placeholder="Type a name (e.g., Rahul)"
                value={demoInput}
                onChange={(e) => setDemoInput(e.target.value)}
                aria-label="Buggy demo volunteer name"
              />
              <button type="submit" className="btn btn-danger">
                Check in (Buggy)
              </button>
            </div>
          </form>

          <div className="demo-list-box">
            <p className="demo-list-label">Rendered List ({mutatedNames.length} shown):</p>
            {mutatedNames.length === 0 ? (
              <p className="empty-inline">List stays empty after clicking Check in (Buggy)!</p>
            ) : (
              <ul className="volunteer-list compact">
                {mutatedNames.map((n, i) => (
                  <li key={`${n}-${i}`} className="volunteer-item">
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleCheckActualArray}
          >
            Force Inspect Mutated Array (Length: {mutationAttempts})
          </button>

          <div className="fix-callout">
            <strong>Corrected Immutable Update:</strong>
            <code>setNames((prevNames) =&gt; [...prevNames, newVolunteer])</code>
          </div>
        </section>
      </div>

      {/* Demo 3: Render-time setCount(0) explanation */}
      <section className="card bug-card" aria-labelledby="demo-render-heading">
        <span className="bug-tag">Bug 4: State Setter During Render (Explained Safely)</span>
        <h3 id="demo-render-heading">Why Calling setCount(0) in the Component Body Is Unsafe</h3>
        <p className="demo-desc">
          The original component calls <code>setCount(0)</code> unconditionally during render. Even
          when <code>Object.is(0, 0)</code> may bail out on the initial zero state, any non-zero
          update gets immediately reset or triggers repeated render-phase updates and{' '}
          <em>&ldquo;Too many re-renders&rdquo;</em> errors. Calling state setters unconditionally
          during render violates React&apos;s pure-render rule and is <strong>not executed</strong>{' '}
          here.
        </p>
        <div className="flowchart-box" aria-label="Render-phase state setter flowchart">
          <span>Component renders</span>
          <span className="arrow">→</span>
          <span>Unconditional setCount(0) runs</span>
          <span className="arrow">→</span>
          <span>Resets count / schedules render-phase update</span>
          <span className="arrow">→</span>
          <span>Repeated rendering or &ldquo;Too many re-renders&rdquo;</span>
        </div>

        <details className="code-details">
          <summary>View Original Buggy Reference Code</summary>
          <pre className="code-block">
            <code>{ORIGINAL_BUGGY_CODE}</code>
          </pre>
        </details>
      </section>
    </div>
  )
}

export default BugDemoPanel
