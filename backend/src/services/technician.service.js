import Intervention from "../models/Intervention.js";
import User from "../models/User.js";
import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
export const getAvailableInterventions = async (technicianId, radiusKm = 5) => {
  const radius = Number(radiusKm);

  if (!Number.isFinite(radius) || radius < 0.1 || radius > 50) {
    const error = new Error("Radius must be between 0.1 and 50km");
    error.statusCode = 400;
    throw error;
  }
  const technician = await User.findOne({
    _id: technicianId,
    role: "technicien",
  }).select("location availability activeIntervention");
  if (!technician) {
    const error = new Error("Technician not found");
    error.statusCode = 404;
    throw error;
  }
  if (!technician.availability) {
    const error = new Error("Technician is unavailable");
    error.statusCode = 403;
    throw error;
  }
  const activeMission = await Intervention.exists({
    technician: technicianId,
    status: { $in: ["affectee", "en_cours"] },
  });
  if (technician.activeIntervention || activeMission) {
    const error = new Error("You already have an active mission");
    error.statusCode = 409;
    throw error;
  }
  const coordinates = technician.location?.coordinates;
  if (
    technician.location?.type !== "Point" ||
    !Array.isArray(coordinates) ||
    coordinates.length !== 2 ||
    !Number.isFinite(coordinates[0]) ||
    !Number.isFinite(coordinates[1]) ||
    coordinates[0] < -180 ||
    coordinates[0] > 180 ||
    coordinates[1] < -90 ||
    coordinates[1] > 90
  ) {
    const error = new Error("Technician location is not available");
    error.statusCode = 400;
    throw error;
  }
  const interventions = await Intervention.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates,
        },
        key: "location",
        distanceField: "distanceMeters",
        maxDistance: radius * 1000,
        spherical: true,
        query: {
          status: "a_prendre_en_charge",
          technician: null,
        },
      },
    },
    {
      $sort: {
        distanceMeters: 1,
      },
    },
    {
      $limit: 5,
    },
    {
      $lookup: {
        from: Site.collection.name,
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    {
      $unwind: "$site",
    },
    {
      $lookup: {
        from: Secteur.collection.name,
        localField: "site.secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    {
      $unwind: {
        path: "$secteur",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        title: 1,
        description: 1,
        status: 1,
        distanceKm: {
          $round: [{ $divide: ["$distanceMeters", 1000] }, 2],
        },
        site: {
          _id: "$site._id",
          name: "$site.name",
          address: "$site.address",
        },
        secteur: {
          _id: "$secteur._id",
          code: "$secteur.code",
          name: "$secteur.name",
        },
      },
    },
  ]);
  return interventions;
};
export const acceptIntervention = async (
  technicianId,
  interventionId,
  radiusKm = 5,
) => {
  const radius = Number(radiusKm);
  if (!Number.isFinite(radius) || radius < 0.1 || radius > 50) {
    const error = new Error("Radius must be between 0.1 and 50km");
    error.statusCode = 400;
    throw error;
  }
  const technician = await User.findOne({
    _id: technicianId,
    role: "technicien",
  }).select("location availability activeIntervention");
  if (!technician) {
    const error = new Error("Technician not found");
    error.statusCode = 404;
    throw error;
  }
  if (!technician.availability) {
    const error = new Error("Technician is unavailable");
    error.statusCode = 403;
    throw error;
  }
  const activeMission = await Intervention.exists({
    technician: technicianId,
    status: { $in: ["affectee", "en_cours"] },
  });
  if (technician.activeIntervention || activeMission) {
    const error = new Error("You already have an active mission");
    error.statusCode = 409;
    throw error;
  }
  const coordinates = technician.location?.coordinates;
  if (
    technician.location?.type !== "Point" ||
    !Array.isArray(coordinates) ||
    coordinates.length !== 2 ||
    !Number.isFinite(coordinates[0]) ||
    !Number.isFinite(coordinates[1]) ||
    coordinates[0] < -180 ||
    coordinates[0] > 180 ||
    coordinates[1] < -90 ||
    coordinates[1] > 90
  ) {
    const error = new Error("Technician location is not available");
    error.statusCode = 400;
    throw error;
  }
  const candidate = await Intervention.findOne({
    _id: interventionId,
    status: "a_prendre_en_charge",
    technician: null,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates,
        },
        $maxDistance: radius * 1000,
      },
    },
  }).populate("site", "name address secteur");
  if (!candidate) {
    const error = new Error(
      "Intervention is unavailable or outside selected radius",
    );
    error.statusCode = 409;
    throw error;
  }
  const lockedTechnician = await User.findOneAndUpdate(
    {
      _id: technicianId,
      role: "technicien",
      availability: true,
      activeIntervention: null,
    },
    {
      $set: {
        activeIntervention: interventionId,
      },
    },
    {
      new: true,
    },
  );
  if (!lockedTechnician) {
    const error = new Error("Technician already has an active mission");
    error.statusCode = 409;
    throw error;
  }
  try {
    const intervention = await Intervention.findOneAndUpdate(
      {
        _id: interventionId,
        site: candidate.site._id,
        status: "a_prendre_en_charge",
        technician: null,
      },
      {
        $set: {
          technician: technicianId,
          status: "affectee",
        },
        $push: {
          history: {
            status: "affectee",
            changedBy: technicianId,
            changedAt: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("site", "name address");
    if (!intervention) {
      const error = new Error("Intervention was already accepted");
      error.statusCode = 409;
      throw error;
    }
    return intervention;
  } catch (error) {
    await User.updateOne(
      {
        _id: technicianId,
        activeIntervention: interventionId,
      },
      {
        $set: {
          activeIntervention: null,
        },
      },
    );
    throw error;
  }
};
export const updateTechnicianLocation = async (technicianId, locationData) => {
  const { longitude, latitude } = locationData;
  const technician = await User.findOneAndUpdate(
    {
      _id: technicianId,
      role: "technicien",
    },
    {
      $set: {
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        positionUpdatedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).select("name email role location positionUpdatedAt");

  return technician;
};
export const updateTechnicianAvailability = async (
  technicianId,
  availability,
) => {
  if (typeof availability !== "boolean") {
    const error = new Error("Availability must be a boolean");
    error.statusCode = 400;
    throw error;
  }
  const technician = await User.findOneAndUpdate(
    {
      _id: technicianId,
      role: "technicien",
    },
    {
      $set: {
        availability,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).select("name email role availability");
  if (!technician) {
    const error = new Error("Technician not found");
    error.statusCode = 404;
    throw error;
  }
  return technician;
};
export const getActiveIntervention = async (technicianId) => {
  const intervention = await Intervention.findOne({
    technician: technicianId,
    status: {
      $in: ["affectee", "en_cours"],
    },
  }).populate("site", "name address");
  return intervention;
};
