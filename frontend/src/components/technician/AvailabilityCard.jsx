export default function AvailabilityCard({
  isAvailable,
  isUpdating,
  errorMessage,
  onToggle,
}) {
  return (
    <section className="availability-section">
      <h2>
        Availability: {isAvailable ? "Available" : "Unavailable"}
      </h2>

      <button
        type="button"
        disabled={isUpdating}
        onClick={onToggle}
      >
        {isUpdating
          ? "Updating..."
          : isAvailable
            ? "Set Unavailable"
            : "Set Available"}
      </button>

      {errorMessage && (
        <p role="alert">{errorMessage}</p>
      )}
    </section>
  );
}
