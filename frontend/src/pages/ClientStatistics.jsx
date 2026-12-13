import { useQuery } from "@tanstack/react-query";

import { getClientInterventions } from "../services/intervention.service.js";

import StatisticsGrid from "@/components/client/StatisticsGrid";

const STATUSES = [
  "a_prendre_en_charge",
  "affectee",
  "en_cours",
  "terminee",
];

export default function ClientStatistics() {
  const interventionsQuery = useQuery({
    queryKey: ["client-interventions"],
    queryFn: getClientInterventions,
  });

  if (interventionsQuery.isPending) {
    return <p>Loading your statistics...</p>;
  }

  if (interventionsQuery.isError) {
    return (
      <p role="alert">
        {interventionsQuery.error?.response?.data?.message ||
          "Failed to load your statistics."}
      </p>
    );
  }

  const interventions =
    interventionsQuery.data?.interventions ?? [];

  const counts = Object.fromEntries(
    STATUSES.map((status) => [
      status,
      interventions.filter(
        (intervention) => intervention.status === status
      ).length,
    ])
  );

  return (
    <div className="client-statistics">
      <section className="page-heading">
        <p className="eyebrow">CLIENT SPACE</p>
        <h1>Statistics</h1>
        <p>A quick overview of your intervention requests.</p>
      </section>

      <StatisticsGrid
        interventions={interventions}
        counts={counts}
      />
    </div>
  );
}
