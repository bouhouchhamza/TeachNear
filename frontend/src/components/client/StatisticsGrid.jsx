export default function StatisticsGrid({ interventions, counts }) {
  const statusLabels = {
    a_prendre_en_charge: "Waiting for a technician",
    affectee: "Assigned",
    en_cours: "In progress",
    terminee: "Completed",
  };

  return (
    <section
      className="stats-grid"
      aria-label="Intervention statistics"
    >
      <article className="stat-card">
        <span>Total interventions</span>
        <strong>{interventions.length}</strong>
      </article>

      {Object.entries(statusLabels).map(([status, label]) => (
        <article className="stat-card" key={status}>
          <span>{label}</span>
          <strong>{counts[status]}</strong>
        </article>
      ))}
    </section>
  );
}
