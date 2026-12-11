import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getClientSites } from "@/services/client.service";
import {
  createClientIntervention,
  getClientInterventions,
} from "@/services/intervention.service";

export default function ClientIntervention() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    site: "",
  });
  const sitesQuery = useQuery({
    queryKey: ["client-sites"],
    queryFn: getClientSites,
  });
  const queryClient = useQueryClient();
  const interventionsQuery = useQuery({
    queryKey: ["client-interventions"],
    queryFn: getClientInterventions,
  });
  const sites = sitesQuery.data?.sites ?? [];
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
    return <p>Failed to load your sites</p>;
  }
  return (
    <div className="client-interventions">
      <section>
        <h1>My Interventions</h1>
        <p>Manage your interventions.</p>
      </section>
      <section>
        <h2>Create New Intervention</h2>
        {sites.length === 0 ? (
          <p>You need to create a site before creating an intervention.</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div>
              <label htmlFor="title">Intervention Title</label>
              <input
                type="text"
                name="title"
                id="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="description">Description</label>
              <textarea
                name="description"
                id="description"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>
            <div>
              <label htmlFor="site">Select site</label>
              <select
                name="site"
                id="site"
                value={formData.site}
                onChange={handleChange}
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
            <button
              type="submit"
              disabled={createInterventionMutation.isPending}
            >
              {createInterventionMutation.isPending
                ? "Creating.."
                : "Create Intervention"}
            </button>
          </form>
        )}
        {createInterventionMutation.isSuccess && (
          <p>Intervention created successfully!</p>
        )}
        {createInterventionMutation.isError && (
          <p>
            {createInterventionMutation.error?.response?.data?.message ||
              "Failed to create intervention"}
          </p>
        )}
      </section>
      <section>
        <h2>
          My Interventions (
          {interventionsQuery.data?.interventions?.length ?? 0})
        </h2>
        {interventionsQuery.isPending ? (
          <p>Loading interventions ...</p>
        ) : interventionsQuery.isError ? (
          <p>Failed to load interventions.</p>
        ) : interventionsQuery.data.interventions.length === 0 ? (
          <p>No interventions yet.</p>
        ) : (
          interventionsQuery.data.interventions.map((intervention) => (
            <article key={intervention._id}>
              <h3>{intervention.title}</h3>
              <p>{intervention.description}</p>
              <p>Site: {intervention.site?.name || "Unknown"}</p>
              <p>Status: {intervention.status}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
