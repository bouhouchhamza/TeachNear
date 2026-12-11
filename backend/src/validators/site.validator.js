import { z } from "zod";

export const createSiteSchema = z.object({
  name: z.string().trim().min(1, "Site name is required"),
  address: z.string().trim().min(1, "Address is required"),

  location: z
    .object({
      type: z.literal("Point"),
      coordinates: z.tuple([
        z.number().min(-180).max(180),
        z.number().min(-90).max(90),
      ]),
    })
    .strict(),
  secteur: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid secteur ID"),
}).strict();
export const updateSiteSchema = createSiteSchema.partial().refine(
  (data)=> Object.keys(data).length > 0,
  {
    message: 'At least one field is required'
  }
)