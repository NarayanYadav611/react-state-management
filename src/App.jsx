import { useState } from 'react'
import CheckInForm from './components/CheckInForm'
import VolunteerList from './components/VolunteerList'
import SaplingCounter from './components/SaplingCounter'
import BugDemoPanel from './components/BugDemoPanel'
import './App.css'

/**
 * Generates a unique, stable ID for each volunteer record.
 */
function createVolunteerId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `vol-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * App (Parent Component)
 * Owns all check-in panel state (`count`, `names`, `name`, `feedback`)
 * and passes data + pure callbacks down to child components via props.
 */
function App() {
  const [count, setCount] = useState(0)
  const [names, setNames] = useState([])
  const [name, setName] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [activeTab, setActiveTab] = useState('fixed')

  function handleAddTwo() {
    setCount((prevCount) => prevCount + 2)
  }

  function handleNameChange(event) {
    setName(event.target.value)
    if (feedback) {
      setFeedback(null)
    }
  }

  function handleCheckIn(event) {
    event.preventDefault()

    const cleanName = name.trim()
    if (!cleanName) {
      setFeedback({
        type: 'error',
        text: 'Please enter a volunteer name before checking in.',
      })
      return
    }

    const isDuplicate = names.some(
      (volunteer) => volunteer.name.toLowerCase() === cleanName.toLowerCase()
    )

    if (isDuplicate) {
      setFeedback({
        type: 'error',
        text: `"${cleanName}" is already registered in the volunteer list.`,
      })
      return
    }

    const newVolunteer = {
      id: createVolunteerId(),
      name: cleanName,
    }

    setNames((prevNames) => [...prevNames, newVolunteer])
    setName('')
    setFeedback({
      type: 'success',
      text: `${cleanName} checked in successfully!`,
    })
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-content">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              🌱
            </span>
            <div>
              <p className="case-badge">Case Study No. 59 • StateBug</p>
              <h1>Plantation-Drive Check-In Panel</h1>
            </div>
          </div>

          <nav className="tab-nav" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'fixed' ? 'active' : ''}`}
              onClick={() => setActiveTab('fixed')}
              aria-pressed={activeTab === 'fixed'}
            >
              Fixed Check-In Panel
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'bug-lab' ? 'active' : ''}`}
              onClick={() => setActiveTab('bug-lab')}
              aria-pressed={activeTab === 'bug-lab'}
            >
              Original Bug Lab
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'fixed' ? (
          <div className="dashboard-grid">
            <div className="left-column">
              <CheckInForm
                name={name}
                onNameChange={handleNameChange}
                onCheckIn={handleCheckIn}
                feedback={feedback}
              />
              <VolunteerList volunteers={names} />
            </div>

            <aside className="right-column">
              <SaplingCounter count={count} onAddTwo={handleAddTwo} />
            </aside>
          </div>
        ) : (
          <BugDemoPanel />
        )}
      </main>

      <footer className="app-footer">
        <p>
          Full Stack Development I • React State Management (useState, Immutability, Functional
          Updates, Keys &amp; Props)
        </p>
      </footer>
    </div>
  )
}

export default App
