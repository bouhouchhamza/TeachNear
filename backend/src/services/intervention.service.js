import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";
import User from "../models/User.js";

export const createClientIntervention = async (clientId, interventionData) => {
  const site = await Site.findOne({
    _id: interventionData.site,
    client: clientId,
  });
  if (!site) {
    return null;
  }
  const intervention = await Intervention.create({
    title: interventionData.title,
    description: interventionData.description,
    site: site._id,
    client: clientId,
    location: site.location,
    status: "a_prendre_en_charge",
    technician: null,
    history: [
      {
        status: "a_prendre_en_charge",
        changedBy: clientId,
        changedAt: new Date(),
      },
    ],
  });
  return intervention;
};

export const getClientInterventions = async (clientId) => {
  const interventions = await Intervention.find({
    client: clientId
  }).populate('site', 'name address').sort({createdAt: -1});
  return interventions;
};
export const startIntervention = async (technicianId, interventionId)=>{
  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      technician: technicianId,
      status: 'affectee',
    },
    {
      $set: {
        status: 'en_cours',
        startedAt: new Date(),
      },
      $push: {
        history: {
          status: 'en_cours',
          changedBy: technicianId,
          changedAt: new Date(),
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).populate('site', 'name address')
  if(!intervention){
    const error = new Error(
      "Intervention not found, not assigned to you, or already started",
    );
    error.statusCode = 409;
    throw error;
  }
  return intervention;
}
export const completeIntervention = async (technicianId, interventionId) =>{
  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      technician: technicianId,
      status: "en_cours",
    },
    {
      $set: {
        status: "terminee",
        completedAt: new Date(),
      },
      $push:{
        history:{
          status:"terminee",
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
  if(!intervention){
    const error = new Error(
      "Intervention not found, not assigned to you, or not in progress",
    );
    error.statusCode = 409;
    throw error;
  }
  await User.findOneAndUpdate(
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
  return intervention
}