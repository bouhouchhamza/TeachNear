export default function DashboardStats({ sectorsCount, sitesCount }) {
  return (
    <section className="dashboard-stats">
      <article className="stat-card">
        <h3>Active Sectors</h3>
        <p>{sectorsCount}</p>
      </article>

      <article className="stat-card">
        <h3>My Sites</h3>
        <p>{sitesCount}</p>
      </article>
    </section>
  );
}
