
import { useQuery } from "@tanstack/react-query";import {
  getClientSectors,
  getClientSites,
} from "../services/client.service.js";

export default function ClientDashboard() {
  const sectorsQuery = useQuery({
    queryKey: ['client-sectors'],
    queryFn: getClientSectors,
  })
  const sitesQuery = useQuery({
    queryKey: ['client-sites'],
    queryFn: getClientSites,
  })
  const sectors = sectorsQuery.data?.sectors ?? [];
  const sites = sitesQuery.data?.sites ?? [];

  if(sectorsQuery.isPending ||sitesQuery.isPending){
    return <p>Loading dashboard...</p>
  }
  if(sectorsQuery.isError ||sitesQuery.isError){
    const error = sectorsQuery.error || sitesQuery.error;
    return (
            <p>
                {error.response?.data?.message || 'Failed to load dashboard'}
            </p>
    )
  }
  return (
    <div className="client-dashboard">

      {/* Welcome Section */}
      <section className="welcome-section">
        <p>CLIENT SPACE</p>
        <h1>Welcome to TeachNear</h1>
        <p>
          Manage your sites and monitor your sectors
          from one place.
        </p>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats">

        <article className="stat-card">
          <h3>Active Sectors</h3>
          <p>{sectors.length}</p>
        </article>

        <article className="stat-card">
          <h3>My Sites</h3>
          <p>{sites.length}</p>
        </article>

      </section>

      {/* Active Sectors */}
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

      {/* My Sites */}
      <section className="sites-section">
        <h2>My Sites</h2>

        {sites.length === 0 ? (
          <p>You don't have any sites yet.</p>
        ) : (
          <div className="sites-list">
            {sites.map((site) => (
              <article key={site._id} className="site-card">
                <h3>{site.name}</h3>
                <p>{site.address}</p>
                <p>
                  Sector: {site.secteur?.name || "Unknown"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
