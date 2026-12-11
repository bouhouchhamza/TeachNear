import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";
export const getActiveSectors = async () => {
  const sectors = await Secteur.find({ isActive: true });

  return sectors;
};
export const getClientSites = async (clientId) => {
  const sites = await Site.find({ client: clientId })
    .populate("secteur", "name")
    .sort({ createdAt: -1 });
  return sites;
};

export const createClientSite = async (clientId, siteData) => {
  const sector = await Secteur.findOne({
    _id: siteData.secteur,
    isActive: true,
  });
  if (!sector) {
    return null;
  }
  const site = await Site.create({
    name: siteData.name,
    address: siteData.address,
    location: siteData.location,
    client: clientId,
    secteur: sector._id,
  });
  await site.populate("secteur", "name");
  return site;
};
export const updateClientSite = async (clientId, siteId, updateData) => {
  if (updateData.secteur) {
    const sector = await Secteur.findOne({
      _id: updateData.secteur,
      isActive: true,
    });

    if (!sector) {
      const error = new Error("Selected sector is unavailable");
      error.statusCode = 400;
      throw error;
    }
  }
  const updatedSite = await Site.findOneAndUpdate(
    {
      _id: siteId,
      client: clientId,
    },
    {
      $set: updateData,
    },
    {
      new: true,
      runValidators: true,
    },
  ).populate("secteur", "name");
  return updatedSite;
};
export const deleteClientSite = async (clientId, siteId) => {
  const site = await Site.findOne({
    _id: siteId,
    client: clientId,
  });
  if (!site) {
    return null;
  }
  const hasIntervention = await Intervention.exists({ site: siteId });
  if (hasIntervention) {
    const error = new Error("Cannot delete a site with existing interventions");
    error.statusCode = 409;
    throw error;
  }
  const deletedSite = await Site.findOneAndDelete({
    _id: siteId,
    client: clientId,
  });
  return deletedSite;
};
