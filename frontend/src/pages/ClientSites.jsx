import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  getClientSites,
  getClientSectors,
  createClientSite,
  updateClientSite,
  deleteClientSite,
} from "@/services/client.service";

import SitesList from "@/components/client/SitesList";
import SiteForm from "@/components/client/SiteForm";

const initialFormData = {
  name: "",
  address: "",
  longitude: "",
  latitude: "",
  secteur: "",
};

export default function ClientSites() {
  const [formData, setFormData] = useState(initialFormData);
  const [editingSiteId, setEditingSiteId] = useState(null);

  const queryClient = useQueryClient();

  const siteQuery = useQuery({
    queryKey: ["client-sites"],
    queryFn: getClientSites,
  });

  const sectorQuery = useQuery({
    queryKey: ["client-sectors"],
    queryFn: getClientSectors,
  });

  const createSiteMutation = useMutation({
    mutationFn: createClientSite,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["client-sites"],
      });

      setFormData(initialFormData);
    },
  });

  const updateSiteMutation = useMutation({
    mutationFn: ({ siteId, updateData }) =>
      updateClientSite(siteId, updateData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["client-sites"],
      });

      setEditingSiteId(null);
      setFormData(initialFormData);
    },
  });

  const deleteSiteMutation = useMutation({
    mutationFn: deleteClientSite,
    onSuccess: (_data, deletedSiteId) => {
      queryClient.invalidateQueries({
        queryKey: ["client-sites"],
      });

      if (editingSiteId === deletedSiteId) {
        setEditingSiteId(null);
        setFormData(initialFormData);
      }
    },
  });

  const sites = siteQuery.data?.sites ?? [];
  const sectors = sectorQuery.data?.sectors ?? [];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const siteData = {
      name: formData.name,
      address: formData.address,
      location: {
        type: "Point",
        coordinates: [
          Number(formData.longitude),
          Number(formData.latitude),
        ],
      },
      secteur: formData.secteur,
    };

    if (editingSiteId) {
      createSiteMutation.reset();

      updateSiteMutation.mutate({
        siteId: editingSiteId,
        updateData: siteData,
      });
    } else {
      updateSiteMutation.reset();
      createSiteMutation.mutate(siteData);
    }
  };

  const handleEdit = (site) => {
    createSiteMutation.reset();
    updateSiteMutation.reset();

    setEditingSiteId(site._id);

    setFormData({
      name: site.name,
      address: site.address,
      longitude: String(site.location.coordinates[0]),
      latitude: String(site.location.coordinates[1]),
      secteur: site.secteur?._id || "",
    });
  };

  const handleDelete = (site) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${site.name}?`
    );

    if (!confirmed) {
      return;
    }

    deleteSiteMutation.reset();
    deleteSiteMutation.mutate(site._id);
  };

  const handleCancel = () => {
    setEditingSiteId(null);
    setFormData(initialFormData);

    updateSiteMutation.reset();
    createSiteMutation.reset();
  };

  if (siteQuery.isPending || sectorQuery.isPending) {
    return <p>Loading sites and sectors...</p>;
  }

  if (siteQuery.isError) {
    return (
      <p>
        {siteQuery.error?.response?.data?.message ||
          "Failed to load sites."}
      </p>
    );
  }

  if (sectorQuery.isError) {
    return <p>Failed to load sectors.</p>;
  }

  return (
    <div className="client-sites">
      <section className="page-heading">
        <h1>My Sites</h1>
        <p>Manage your registered sites.</p>
      </section>

      <SitesList
        sites={sites}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isDeleting={deleteSiteMutation.isPending}
      />

      <SiteForm
        formData={formData}
        sectors={sectors}
        editingSiteId={editingSiteId}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isCreating={createSiteMutation.isPending}
        isUpdating={updateSiteMutation.isPending}
        createSuccess={createSiteMutation.isSuccess}
        createError={createSiteMutation.isError}
        updateSuccess={updateSiteMutation.isSuccess}
        updateError={updateSiteMutation.isError}
        createErrorMessage={
          createSiteMutation.error?.response?.data?.message
        }
        updateErrorMessage={
          updateSiteMutation.error?.response?.data?.message
        }
      />

      {deleteSiteMutation.isSuccess && (
        <p className="success-message">Site deleted successfully!</p>
      )}

      {deleteSiteMutation.isError && (
        <p className="error-message">
          {deleteSiteMutation.error?.response?.data?.message ||
            "Failed to delete site."}
        </p>
      )}
    </div>
  );
}
