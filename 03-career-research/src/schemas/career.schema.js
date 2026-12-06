import { z } from "zod"

export const AnalyzeCareerSchema = z.object({
    targetRole: z.string(),
    currentSkills: z.array(z.string()),
    experienceLevel: z.string(),
    location: z.string()
})