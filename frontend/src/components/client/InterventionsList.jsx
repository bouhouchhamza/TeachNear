export default function InterventionsList({
  interventions,
  isLoading,
  isError,
}) {
  return (
    <section>
      <h2>My Interventions ({interventions.length})</h2>

      {isLoading ? (
        <p>Loading interventions...</p>
      ) : isError ? (
        <p>Failed to load interventions.</p>
      ) : interventions.length === 0 ? (
        <p>No interventions yet.</p>
      ) : (
        interventions.map((intervention) => (
          <article key={intervention._id}>
            <h3>{intervention.title}</h3>
            <p>{intervention.description}</p>
            <p>Site: {intervention.site?.name || "Unknown"}</p>
            <p>Status: {intervention.status}</p>
          </article>
        ))
      )}
    </section>
  );
}
