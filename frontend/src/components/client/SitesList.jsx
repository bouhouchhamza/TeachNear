export default function SitesList({
  sites,
  onEdit,
  onDelete,
  isDeleting,
}) {
  return (
    <section>
      <h2>My Sites ({sites.length})</h2>

      {sites.length === 0 ? (
        <p>You don't have any sites yet.</p>
      ) : (
        <div className="sites-list">
          {sites.map((site) => (
            <article key={site._id} className="site-card">
              <h3>{site.name}</h3>
              <p>{site.address}</p>
              <p>Sector: {site.secteur?.name || "Unknown"}</p>

              {(onEdit || onDelete) && (
                <div className="site-actions">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(site)}
                    >
                      Edit
                    </button>
                  )}

                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(site)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
