export default function SectorsList({ sectors }) {
  return (
    <section className="sectors-section">
      <h2>Active Sectors</h2>

      {sectors.length === 0 ? (
        <p>No active sectors found.</p>
      ) : (
        <div className="sectors-list">
          {sectors.map((sector) => (
            <article key={sector._id} className="sector-card">
              <h3>{sector.name}</h3>
              <span>Active</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
