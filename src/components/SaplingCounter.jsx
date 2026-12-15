/**
 * SaplingCounter
 * Displays the total saplings planted and supports two update methods:
 * 1) Quick increment (+2 Saplings)
 * 2) Manual sapling entry (custom positive whole number)
 */
function SaplingCounter({
  count,
  onAddTwo,
  manualSaplings,
  onManualSaplingsChange,
  onAddManualSaplings,
  counterFeedback,
}) {
  return (
    <section className="card counter-card" aria-labelledby="counter-heading">
      <div className="card-header">
        <h2 id="counter-heading">Sapling Counter</h2>
        <p className="card-subtitle">
          Add saplings in batches of two or enter a custom positive whole number.
        </p>
      </div>

      <div className="counter-display">
        <span className="counter-label">Total Saplings Planted</span>
        <p className="counter-value" data-testid="sapling-total">
          {count}
        </p>
      </div>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={onAddTwo}
      >
        +2 Saplings
      </button>

      <div className="manual-entry-divider" aria-hidden="true">
        <span>or add manually</span>
      </div>

      <form className="manual-entry-form" onSubmit={onAddManualSaplings} noValidate>
        <label htmlFor="manual-saplings-input" className="input-label">
          Manual Sapling Entry
        </label>
        <div className="input-row">
          <input
            id="manual-saplings-input"
            type="number"
            min="1"
            step="1"
            className="text-input"
            placeholder="e.g., 15"
            value={manualSaplings}
            onChange={onManualSaplingsChange}
          />
          <button type="submit" className="btn btn-primary">
            Add Saplings
          </button>
        </div>
      </form>

      {counterFeedback && (
        <p
          role={counterFeedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`feedback feedback-${counterFeedback.type}`}
        >
          {counterFeedback.text}
        </p>
      )}
    </section>
  )
}

export default SaplingCounter
