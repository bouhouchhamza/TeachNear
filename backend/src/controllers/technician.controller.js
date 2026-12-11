import {
  getAvailableInterventions,
  acceptIntervention,
  updateTechnicianLocation,
  updateTechnicianAvailability,
  getActiveIntervention,
} from "../services/technician.service.js";
import {
  startIntervention,
  completeIntervention,
} from "../services/intervention.service.js";
export const getAvailableInterventionsController = async (req, res) => {
  try {
    const interventions = await getAvailableInterventions(
      req.user.id,
      req.query.radius ?? 5,
    );
    return res.status(200).json({
      success: true,
      count: interventions.length,
      interventions,
    });
  } catch (error) {
    console.error("Get Available Interventions Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch available interventions",
    });
  }
};
export const acceptInterventionController = async (req, res) => {
  try {
    const intervention = await acceptIntervention(
      req.user.id,
      req.params.interventionId,
      req.query.radius ?? 5,
    );
    if (!intervention) {
      return res.status(409).json({
        success: false,
        message: "This intervention is no longer available",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Intervention accepted successfully",
      intervention,
    });
  } catch (error) {
    console.error("Accept Intervention Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to accept intervention",
    });
  }
};
export const updateTechnicianLocationController = async (req, res) => {
  try {
    const technician = await updateTechnicianLocation(req.user.id, req.body);
    if (!technician) {
      return res.status(404).json({
        success: false,
        message: "Technician not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Location updated successfully",
      technician,
    });
  } catch (error) {
    console.error("Update Technician Location Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update technician location",
    });
  }
};
export const updateTechnicianAvailabilityController = async (req, res) => {
  try {
    const technician = await updateTechnicianAvailability(
      req.user.id,
      req.body.availability,
    );

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      technician,
    });
  } catch (error) {
    console.error("Update Availability Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update availability",
    });
  }
};
export const startInterventionController = async (req, res) => {
  try {
    const intervention = await startIntervention(
      req.user.id,
      req.params.interventionId,
    );
    return res.status(200).json({
      success: true,
      message: "Intervention started successfully",
      intervention,
    });
  } catch (error) {
    console.error("Start Intervention Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to start intervention",
    });
  }
};
export const completeInterventionController = async (req, res) => {
  try {
    const intervention = await completeIntervention(
      req.user.id,
      req.params.interventionId,
    );
    return res.status(200).json({
      success: true,
      message: "Intervention completed successfully",
      intervention,
    });
  } catch (error) {
    console.error("Complete Intervention Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to complete intervention",
    });
  }
};
export const getActiveInterventionController = async (req, res) => {
  try {
    const intervention = await getActiveIntervention(req.user.id);

    return res.status(200).json({
      success: true,
      intervention,
    });
  } catch (error) {
    console.error("Get Active Intervention Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch active intervention",
    });
  }
};
