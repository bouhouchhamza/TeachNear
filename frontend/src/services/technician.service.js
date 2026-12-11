import api from "./api.js";

export const updateTechnicianLocation = async (locationData) => {
  const response = await api.patch("/technician/location", locationData);
  return response.data;
};
export const getAvailableInterventions = async () => {
  const response = await api.get("/technician/available-interventions");
  return response.data;
};

export const acceptIntervention = async (interventionId) => {
  const response = await api.patch(
    `/technician/interventions/${interventionId}/accept`,
  );
  return response.data;
};
export const updateTechnicianAvailability = async (availability) => {
  const response = await api.patch("/technician/availability", {
    availability,
  });
  return response.data;
};
export const startIntervention = async (interventionId) => {
  const response = await api.patch(
    `/technician/interventions/${interventionId}/start`,
  );
  return response.data;
};
export const completeIntervention = async (interventionId) => {
  const response = await api.patch(
    `/technician/interventions/${interventionId}/complete`,
  );
  return response.data;
};
export const getActiveIntervention = async () => {
  const response = await api.get("/technician/active-intervention");
  return response.data;
};
