import { z } from "zod";

export const createInterventionSchema = z
  .object({
    title: z.string().trim().min(1, "Intervention title is required"),
    description: z
      .string()
      .trim()
      .min(1, "Intervention description is required"),
    site: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid site ID"),
  })
  .strict();
