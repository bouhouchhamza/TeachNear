import { createClientIntervention, getClientInterventions } from "../services/intervention.service.js";

export const createInterventionController = async(req,res)=>{
    try{
        const intervention = await createClientIntervention(req.user.id, req.body);
        if(!intervention){
            return res.status(404).json({
                success:false,
                message: "Site not found or does not belong to this client",
            });
        }
        return res.status(201).json({
            success:true,
            message:"Intervention created successfully",
            intervention,
        });
    }catch(error){
        console.error('Create Intervention error:',error);
        return res.status(500).json({
            success:false,
            message: "Failed to create intervention",
        });
    }
};
export const getInterventionsController = async(req,res)=>{
    try{
        const interventions = await getClientInterventions(req.user.id);
        return  res.status(200).json({
            success:true,
            count: interventions.length,
            interventions,
        });
    }catch(error){
        console.error('Get client Intervention Error', error)
        return res.status(500).json({
            success:false,
            message: 'Failed to fetch intervention'
        })
    }
}