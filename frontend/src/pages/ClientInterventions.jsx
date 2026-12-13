import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { getClientSites } from "@/services/client.service";

import {
  createClientIntervention,
  getClientInterventions,
} from "@/services/intervention.service";

import CreateInterventionForm from "@/components/client/CreateInterventionForm";
import InterventionsList from "@/components/client/InterventionsList";

export default function ClientInterventions() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    site: "",
  });

  const queryClient = useQueryClient();

  const sitesQuery = useQuery({
    queryKey: ["client-sites"],
    queryFn: getClientSites,
  });

  const interventionsQuery = useQuery({
    queryKey: ["client-interventions"],
    queryFn: getClientInterventions,
  });

  const sites = sitesQuery.data?.sites ?? [];
  const interventions = interventionsQuery.data?.interventions ?? [];

  const createInterventionMutation = useMutation({
    mutationFn: createClientIntervention,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["client-interventions"],
      });

      setFormData({
        title: "",
        description: "",
        site: "",
      });
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createInterventionMutation.mutate(formData);
  };

  if (sitesQuery.isPending) {
    return <p>Loading sites...</p>;
  }

  if (sitesQuery.isError) {
    return <p>Failed to load your sites.</p>;
  }

  return (
    <div className="client-interventions">
      <section className="page-heading">
        <h1>My Interventions</h1>
        <p>Manage your interventions.</p>
      </section>

      <CreateInterventionForm
        sites={sites}
        formData={formData}
        onChange={handleChange}
        onSubmit={handleSubmit}
        isCreating={createInterventionMutation.isPending}
        isSuccess={createInterventionMutation.isSuccess}
        isError={createInterventionMutation.isError}
        errorMessage={createInterventionMutation.error?.response?.data?.message}
      />

      <InterventionsList
        interventions={interventions}
        isLoading={interventionsQuery.isPending}
        isError={interventionsQuery.isError}
      />
    </div>
  );
}
