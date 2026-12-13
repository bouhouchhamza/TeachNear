import TechnicianMap from "../TechnicianMap";

export default function LocationCard({
  currentLocation,
  isTracking,
  isGettingLocation,
  locationError,
  isSavingLocation,
  isLocationSaved,
  locationSaveError,
  onStartTracking,
  onStopTracking,
}) {
  return (
    <section className="location-card">
      <div className="location-card-header">
        <div>
          <h2>My Location</h2>
          <p>Share your current location to find nearby interventions.</p>
        </div>

        <span
          className={`location-status ${isTracking ? "active" : "inactive"}`}
        >
          {isTracking ? "GPS Active" : "GPS Inactive"}
        </span>
      </div>

      <div className="location-map-container">
        <TechnicianMap currentLocation={currentLocation} />
      </div>

      <div className="location-actions">
        <button
          type="button"
          className={isTracking ? "button-danger" : "button-primary"}
          onClick={isTracking ? onStopTracking : onStartTracking}
        >
          {isGettingLocation
            ? "Getting location..."
            : isTracking
              ? "Stop Location Tracking"
              : "Start Location Tracking"}
        </button>
      </div>

      <div className="location-feedback" aria-live="polite">
        {isGettingLocation && <p>Getting your current location...</p>}

        {isSavingLocation && <p>Saving your location...</p>}

        {isLocationSaved && !isSavingLocation && (
          <p className="success-message">Location updated successfully!</p>
        )}

        {locationError && <p className="error-message">{locationError}</p>}

        {locationSaveError && (
          <p className="error-message">{locationSaveError}</p>
        )}
      </div>
    </section>
  );
}
