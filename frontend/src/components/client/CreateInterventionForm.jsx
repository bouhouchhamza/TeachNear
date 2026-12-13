export default function CreateInterventionForm({
  sites,
  formData,
  onChange,
  onSubmit,
  isCreating,
  isSuccess,
  isError,
  errorMessage,
}) {
  return (
    <section>
      <h2>Create New Intervention</h2>

      {sites.length === 0 ? (
        <p>You need to create a site before creating an intervention.</p>
      ) : (
        <form onSubmit={onSubmit}>
          <div>
            <label htmlFor="title">Intervention Title</label>
            <input
              type="text"
              name="title"
              id="title"
              value={formData.title}
              onChange={onChange}
              required
            />
          </div>

          <div>
            <label htmlFor="description">Description</label>
            <textarea
              name="description"
              id="description"
              value={formData.description}
              onChange={onChange}
              required
            />
          </div>

          <div>
            <label htmlFor="site">Select site</label>
            <select
              name="site"
              id="site"
              value={formData.site}
              onChange={onChange}
              required
            >
              <option value="">Select a site</option>
              {sites.map((site) => (
                <option key={site._id} value={site._id}>
                  {site.name} - {site.address}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={isCreating}>
            {isCreating ? "Creating..." : "Create Intervention"}
          </button>
        </form>
      )}

      {isSuccess && (
        <p className="success-message">
          Intervention created successfully!
        </p>
      )}

      {isError && (
        <p className="error-message">
          {errorMessage || "Failed to create intervention."}
        </p>
      )}
    </section>
  );
}
