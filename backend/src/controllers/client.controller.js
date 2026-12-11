import {
  getActiveSectors,
  getClientSites as fetchClientSites,
  createClientSite,
  updateClientSite as updateSiteService,
  deleteClientSite as deleteSiteService,
} from "../services/client.service.js";

export const getClientSectors = async (req, res) => {
  try {
    const sectors = await getActiveSectors();

    return res.status(200).json({
      success: true,
      count: sectors.length,
      sectors,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch sectors",
    });
  }
};
export const getClientSites = async (req, res) => {
  try {
    const sites = await fetchClientSites(req.user.id);
    return res.status(200).json({
      success: true,
      count: sites.length,
      sites,
    });
  } catch (error) {
    console.error("Get Client Sites Error", error);
    return res.status(500).json({
      message: "Failed to fetch Sites",
    });
  }
};
export const createSiteController = async (req, res) => {
  try {
    const site = await createClientSite(req.user.id, req.body);
    if (!site) {
      return res.status(400).json({
        success: false,
        message: "Selected sector is unavailable",
      });
    }
    return res.status(201).json({
      success: true,
      message: "Site created successfully",
      site,
    });
  } catch (error) {
    console.error("Create Site Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create site",
    });
  }
};

export const updateSiteController = async (req, res) => {
  try {
    const site = await updateSiteService(
      req.user.id,
      req.params.siteId,
      req.body,
    );
    if (!site) {
      return res.status(404).json({
        success: false,
        message: "Site not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Site updated successfully!",
      site,
    });
  } catch (error) {
    console.error("Update Site Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Failed to update site",
    });
  }
};

export const deleteSiteController = async (req, res) => {
  try {
    const site = await deleteSiteService(req.user.id, req.params.siteId);
    if(!site){
      return res.status(404).json({
        success:false,
        message:'Site not found',
      });
    }
    return res.status(200).json({
      success:true,
      message:'Site deleted successfully',
      site,
    });
  } catch(error) {
    console.error('Delete Site Error:',error);
    return res.status(error.statusCode || 500).json({
      success:false,
      message:error.statusCode ? error.message : 'Failed to delete site',
    });
  }
};
