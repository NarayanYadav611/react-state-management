/**
 * CheckInForm
 * Controlled form for registering volunteers at the plantation drive.
 * All state is owned by App and passed down via props.
 */
function CheckInForm({ name, onNameChange, onCheckIn, feedback }) {
  return (
    <section className="card" aria-labelledby="checkin-heading">
      <div className="card-header">
        <h2 id="checkin-heading">Volunteer Check-In</h2>
        <p className="card-subtitle">
          Enter a volunteer&apos;s full name to register them for today&apos;s drive.
        </p>
      </div>

      <form className="checkin-form" onSubmit={onCheckIn} noValidate>
        <label htmlFor="volunteer-name-input" className="input-label">
          Volunteer Name
        </label>

        <div className="input-row">
          <input
            id="volunteer-name-input"
            type="text"
            className="text-input"
            placeholder="e.g., Rahul Sharma"
            value={name}
            onChange={onNameChange}
            autoComplete="off"
          />
          <button type="submit" className="btn btn-primary">
            Check In
          </button>
        </div>
      </form>

      {feedback && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`feedback feedback-${feedback.type}`}
        >
          {feedback.text}
        </p>
      )}
    </section>
  )
}

export default CheckInForm
