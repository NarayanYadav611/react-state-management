/**
 * VolunteerList
 * Displays all checked-in volunteers using stable unique IDs as React keys.
 */
function VolunteerList({ volunteers }) {
  return (
    <section className="card" aria-labelledby="volunteers-heading">
      <div className="card-header row-between">
        <div>
          <h2 id="volunteers-heading">Registered Volunteers</h2>
          <p className="card-subtitle">
            Volunteers appear immediately upon check-in.
          </p>
        </div>
        <span className="badge" aria-label={`Total volunteers: ${volunteers.length}`}>
          {volunteers.length} {volunteers.length === 1 ? 'Volunteer' : 'Volunteers'}
        </span>
      </div>

      {volunteers.length === 0 ? (
        <div className="empty-state">
          <p>No volunteers checked in yet. Add the first volunteer above!</p>
        </div>
      ) : (
        <ul className="volunteer-list">
          {volunteers.map((volunteer, index) => (
            <li key={volunteer.id} className="volunteer-item">
              <div className="volunteer-info">
                <span className="volunteer-index" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="volunteer-name">{volunteer.name}</span>
              </div>
              <span className="volunteer-meta">Checked in</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default VolunteerList
