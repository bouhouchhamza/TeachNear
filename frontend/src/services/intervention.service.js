import api from "./api.js";

export const createClientIntervention = async (interventionData) => {
  const response = await api.post("/client/interventions", interventionData);
  return response.data;
};
export const getClientInterventions = async () => {
  const response = await api.get("/client/interventions");
  return response.data;
};
