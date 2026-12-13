export default function SiteForm({
  formData,
  sectors,
  editingSiteId,
  onChange,
  onSubmit,
  onCancel,
  isCreating,
  isUpdating,
  createSuccess,
  createError,
  updateSuccess,
  updateError,
  createErrorMessage,
  updateErrorMessage,
}) {
  return (
    <section className="create-site-section">
      <h2>{editingSiteId ? "Update Site" : "Add New Site"}</h2>

      <form onSubmit={onSubmit}>
        <div>
          <label htmlFor="name">Site Name</label>
          <input
            type="text"
            name="name"
            id="name"
            value={formData.name}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label htmlFor="address">Address</label>
          <input
            type="text"
            name="address"
            id="address"
            value={formData.address}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label htmlFor="longitude">Longitude</label>
          <input
            type="number"
            step="any"
            min="-180"
            max="180"
            name="longitude"
            id="longitude"
            value={formData.longitude}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label htmlFor="latitude">Latitude</label>
          <input
            type="number"
            step="any"
            min="-90"
            max="90"
            name="latitude"
            id="latitude"
            value={formData.latitude}
            onChange={onChange}
            required
          />
        </div>

        <div>
          <label htmlFor="secteur">Sector</label>
          <select
            name="secteur"
            id="secteur"
            value={formData.secteur}
            onChange={onChange}
            required
          >
            <option value="">Select a sector</option>

            {sectors.map((sector) => (
              <option key={sector._id} value={sector._id}>
                {sector.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isCreating || isUpdating}
        >
          {isUpdating
            ? "Updating..."
            : isCreating
              ? "Creating..."
              : editingSiteId
                ? "Update Site"
                : "Create Site"}
        </button>

        {editingSiteId && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>

      {createSuccess && (
        <p className="success-message">Site created successfully!</p>
      )}

      {createError && (
        <p className="error-message">
          {createErrorMessage || "Failed to create site."}
        </p>
      )}

      {updateSuccess && (
        <p className="success-message">Site updated successfully!</p>
      )}

      {updateError && (
        <p className="error-message">
          {updateErrorMessage || "Failed to update site."}
        </p>
      )}
    </section>
  );
}
