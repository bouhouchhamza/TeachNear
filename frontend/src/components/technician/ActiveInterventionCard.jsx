const STATUS_LABELS = {
  a_prendre_en_charge: "Waiting for technician",
  affectee: "Assigned",
  en_cours: "In progress",
  terminee: "Completed",
};

export default function ActiveInterventionCard({
  intervention,
  isLoading,
  isError,
  isStarting,
  isCompleting,
  onStart,
  onComplete,
  startError,
  completeError,
}) {
  return (
    <section className="active-intervention-section">
      <div className="technician-section-heading">
        <div>
          <p className="eyebrow">YOUR CURRENT TASK</p>
          <h2>My Active Intervention</h2>
        </div>
      </div>

      {isLoading ? (
        <p>Checking active intervention...</p>
      ) : isError ? (
        <p className="error-message" role="alert">
          Failed to load active intervention.
        </p>
      ) : intervention ? (
        <article className="technician-intervention-card">
          <div className="intervention-card-header">
            <h3>{intervention.title}</h3>
            <span className={`intervention-status status-${intervention.status}`}>
              {STATUS_LABELS[intervention.status] || intervention.status}
            </span>
          </div>

          <p className="intervention-description">
            {intervention.description || "No description provided."}
          </p>

          <div className="intervention-details">
            <p>
              <strong>Site</strong>
              <span>{intervention.site?.name || "Unknown"}</span>
            </p>

            <p>
              <strong>Address</strong>
              <span>{intervention.site?.address || "Unknown"}</span>
            </p>
          </div>

          {intervention.status === "affectee" && (
            <button
              type="button"
              className="button-primary"
              disabled={isStarting}
              onClick={() => onStart(intervention._id)}
            >
              {isStarting ? "Starting..." : "Start intervention"}
            </button>
          )}

          {intervention.status === "en_cours" && (
            <button
              type="button"
              className="button-success"
              disabled={isCompleting}
              onClick={() => onComplete(intervention._id)}
            >
              {isCompleting ? "Completing..." : "Complete intervention"}
            </button>
          )}
        </article>
      ) : (
        <div className="technician-empty-state">
          <h3>No active intervention</h3>
          <p>You don't have an intervention assigned at the moment.</p>
        </div>
      )}

      {startError && (
        <p className="error-message" role="alert">
          {startError}
        </p>
      )}

      {completeError && (
        <p className="error-message" role="alert">
          {completeError}
        </p>
      )}
    </section>
  );
}
