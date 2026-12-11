import {z} from "zod";

export const updateTechnicianLocationSchema = z.object({
    longitude: z.number().min(-180).max(180),
    latitude: z.number().min(-90).max(90),    
}).strict();
export const updateTechnicianAvailabilitySchema = z.object({
    availability: z.boolean(),
}).strict();