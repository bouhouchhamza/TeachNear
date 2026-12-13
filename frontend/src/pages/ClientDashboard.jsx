
import { useQuery } from "@tanstack/react-query";

import {
  getClientSectors,
  getClientSites,
} from "../services/client.service.js";

import DashboardWelcome from "../components/client/DashboardWelcome";
import DashboardStats from "../components/client/DashboardStats";
import SectorsList from "../components/client/SectorsList";
import SitesList from "../components/client/SitesList";

export default function ClientDashboard() {
  const sectorsQuery = useQuery({
    queryKey: ["client-sectors"],
    queryFn: getClientSectors,
  });

  const sitesQuery = useQuery({
    queryKey: ["client-sites"],
    queryFn: getClientSites,
  });

  const sectors = sectorsQuery.data?.sectors ?? [];
  const sites = sitesQuery.data?.sites ?? [];

  if (sectorsQuery.isPending || sitesQuery.isPending) {
    return <p>Loading dashboard...</p>;
  }

  if (sectorsQuery.isError || sitesQuery.isError) {
    const error = sectorsQuery.error || sitesQuery.error;

    return (
      <p>
        {error.response?.data?.message || "Failed to load dashboard."}
      </p>
    );
  }

  return (
    <div className="client-dashboard">
      <DashboardWelcome />

      <DashboardStats
        sectorsCount={sectors.length}
        sitesCount={sites.length}
      />

      <SectorsList sectors={sectors} />

      <SitesList sites={sites} />
    </div>
  );
}
