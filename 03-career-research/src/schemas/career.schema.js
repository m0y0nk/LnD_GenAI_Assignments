import { z } from "zod"

export const analyzeCareerSchema = z.object({
    targetRole: z.string().trim().min(1, "targetRole is required"),
    currentSkills: z.array(z.string().trim().min(1)),
    experienceLevel: z.string().trim().min(1, "experienceLevel is required"),
    location: z.string().trim().min(1, "location is required"),
    weeksAvailable: z.number().int().min(1).max(52).optional()
})

export const researchAgentResponseSchema = z.object({
    response: z.string()
})