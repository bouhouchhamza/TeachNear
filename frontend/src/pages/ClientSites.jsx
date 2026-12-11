import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  getClientSites,
  getClientSectors,
  createClientSite,
  updateClientSite,
  deleteClientSite,
} from "@/services/client.service";

export default function ClientSites() {
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    longitude: "",
    latitude: "",
    secteur: "",
  });
  const [editingSiteId, setEditingSiteId] = useState(null);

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
        coordinates: [Number(formData.longitude), Number(formData.latitude)],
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
  const handleDelete = (site) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${site.name}`);
    if (!confirmed) {
      return;
    }
    deleteSiteMutation.reset();
    deleteSiteMutation.mutate(site._id);
  };
  const queryClient = useQueryClient();
  const createSiteMutation = useMutation({
    mutationFn: createClientSite,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["client-sites"],
      });
      setFormData({
        name: "",
        address: "",
        longitude: "",
        latitude: "",
        secteur: "",
      });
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
      setFormData({
        name: "",
        address: "",
        longitude: "",
        latitude: "",
        secteur: "",
      });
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
        setFormData({
          name: "",
          address: "",
          longitude: "",
          latitude: "",
          secteur: "",
        });
      }
    },
  });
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
  const siteQuery = useQuery({
    queryKey: ["client-sites"],
    queryFn: getClientSites,
  });
  const sectorQuery = useQuery({
    queryKey: ["client-sectors"],
    queryFn: getClientSectors,
  });
  const sectors = sectorQuery.data?.sectors ?? [];
  const sites = siteQuery.data?.sites ?? [];

  if (siteQuery.isPending || sectorQuery.isPending) {
    return <p>Loading sites and sectors...</p>;
  }
  if (siteQuery.isError) {
    return (
      <p>{siteQuery.error.response?.data?.message || "Failed to load sites"}</p>
    );
  }
  if (sectorQuery.isError) {
    return <p>Failed to load sectors.</p>;
  }
  return (
    <div className="client-sites">
      <section>
        <h1>My Sites</h1>
        <p>Manage your registred sites.</p>
      </section>
      <section>
        <h2>My Sites ({sites.length})</h2>
        {sites.length === 0 ? (
          <p>You don't have any sites yet</p>
        ) : (
          <div className="sites-list">
            {sites.map((site) => (
              <article key={site._id} className="site-card">
                <h3>{site.name}</h3>
                <p>{site.address}</p>
                <p>Sector : {site.secteur?.name || "Unkown"}</p>
                <button type="button" onClick={() => handleEdit(site)}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(site)}
                  disabled={deleteSiteMutation.isPending}
                >
                  {deleteSiteMutation.isPending ? "Deleting..." : "Delete"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
      <section className="create-site-section">
        <h2>{editingSiteId ? "Update Site" : "Add New Site"}</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">Site Name</label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label htmlFor="address">Address</label>
            <input
              type="text"
              name="address"
              id="address"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label htmlFor="longitude">longitude</label>
            <input
              type="number"
              step="any"
              min="-180"
              max="180"
              name="longitude"
              id="longitude"
              value={formData.longitude}
              required
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="latitude">Latitude</label>
            <input
              type="number"
              step="any"
              min="-90"
              max="90"
              name="latitude"
              id="latitude"
              value={formData.latitude}
              required
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="secteur">Sector</label>
            <select
              name="secteur"
              id="secteur"
              value={formData.secteur}
              onChange={handleChange}
              required
            >
              <option value="">Select a sector</option>
              {sectors.map((sector) => (
                <option key={sector._id} value={sector._id}>
                  {sector.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={
              createSiteMutation.isPending || updateSiteMutation.isPending
            }
          >
            {updateSiteMutation.isPending
              ? "Updating..."
              : createSiteMutation.isPending
                ? "Creating..."
                : editingSiteId
                  ? "Update Site"
                  : "Create Site"}
          </button>
          {editingSiteId && (
            <button
              type="button"
              onClick={() => {
                setEditingSiteId(null);
                setFormData({
                  name: "",
                  address: "",
                  longitude: "",
                  latitude: "",
                  secteur: "",
                });
                updateSiteMutation.reset();
                createSiteMutation.reset();
              }}
            >
              Cancel
            </button>
          )}
        </form>
        {createSiteMutation.isSuccess && <p>Site created successfully!</p>}
        {createSiteMutation.isError && (
          <p>
            {createSiteMutation.error?.response?.data?.message ||
              "Failed to create site"}
          </p>
        )}
        {updateSiteMutation.isSuccess && <p>Site updated successfully!</p>}
        {updateSiteMutation.isError && (
          <p>
            {updateSiteMutation.error?.response?.data?.message ||
              "Failed to update site"}
          </p>
        )}
        {deleteSiteMutation.isSuccess && <p>Site deleted successfully!</p>}
        {deleteSiteMutation.isError && (
          <p>
            {deleteSiteMutation.error?.response?.data?.message ||
              "Failed to delete site"}
          </p>
        )}
      </section>
    </div>
  );
}
