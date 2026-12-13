const STATUS_LABELS = {
  a_prendre_en_charge: "Waiting for technician",
  affectee: "Assigned",
  en_cours: "In progress",
  terminee: "Completed",
};

export default function NearbyInterventions({
  isAvailable,
  isActiveLoading,
  isActiveError,
  activeIntervention,
  isTracking,
  hasSavedLocation,
  isLoading,
  isError,
  errorMessage,
  interventions,
  isAccepting,
  acceptSuccess,
  acceptError,
  onAccept,
}) {
  const renderMessage = (title, description) => (
    <div className="technician-empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );

  return (
    <section className="nearby-interventions-section">
      <div className="technician-section-heading">
        <div>
          <p className="eyebrow">WORK OPPORTUNITIES</p>
          <h2>Nearby Interventions</h2>
          <p>Interventions available around your current location.</p>
        </div>

        <span className="intervention-count">
          {interventions.length} available
        </span>
      </div>

      {!isAvailable ? (
        renderMessage(
          "You are unavailable",
          "Set your availability to Available to search for interventions."
        )
      ) : isActiveLoading ? (
        <p>Checking active intervention...</p>
      ) : isActiveError ? (
        <p className="error-message" role="alert">
          Could not verify your active intervention.
        </p>
      ) : activeIntervention ? (
        renderMessage(
          "You already have an active intervention",
          "Complete your current intervention before accepting another one."
        )
      ) : !isTracking || !hasSavedLocation ? (
        renderMessage(
          "Location required",
          "Start GPS tracking and share your location to find nearby interventions."
        )
      ) : isLoading ? (
        <p>Loading nearby interventions...</p>
      ) : isError ? (
        <p className="error-message" role="alert">
          {errorMessage || "Failed to load nearby interventions."}
        </p>
      ) : interventions.length === 0 ? (
        renderMessage(
          "No nearby interventions",
          "There are currently no available interventions within 5 km."
        )
      ) : (
        <div className="nearby-interventions-list">
          {interventions.map((intervention) => (
            <article
              className="technician-intervention-card"
              key={intervention._id}
            >
              <div className="intervention-card-header">
                <h3>{intervention.title}</h3>

                <span
                  className={`intervention-status status-${intervention.status}`}
                >
                  {STATUS_LABELS[intervention.status] ||
                    intervention.status}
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

              <button
                type="button"
                className="button-primary"
                disabled={isAccepting || !isAvailable}
                onClick={() => onAccept(intervention._id)}
              >
                {isAccepting ? "Accepting..." : "Accept intervention"}
              </button>
            </article>
          ))}
        </div>
      )}

      {acceptSuccess && (
        <p className="success-message" role="status">
          Intervention accepted successfully!
        </p>
      )}

      {acceptError && (
        <p className="error-message" role="alert">
          {acceptError}
        </p>
      )}
    </section>
  );
}
