/**
 * SaplingCounter
 * Displays the total saplings planted and triggers the +2 functional update.
 */
function SaplingCounter({ count, onAddTwo }) {
  return (
    <section className="card counter-card" aria-labelledby="counter-heading">
      <div className="card-header">
        <h2 id="counter-heading">Sapling Counter</h2>
        <p className="card-subtitle">
          Each batch records two saplings planted using functional state updates.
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
    </section>
  )
}

export default SaplingCounter
