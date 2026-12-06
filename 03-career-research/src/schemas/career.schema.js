import { z } from "zod"

export const analyzeCareerSchema = z.object({
    targetRole: z.string(),
    currentSkills: z.array(z.string()),
    experienceLevel: z.string(),
    location: z.string()
})

export const researchAgentResponseSchema = z.object({
    response: z.string()
})