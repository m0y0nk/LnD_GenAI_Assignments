import { z } from "zod"

export const helpdeskChatRequestSchema = z.object({
    prompt: z.string().trim().min(1, "Prompt is required.")
})

export const getUniversityInformationToolSchema = z.object({
    topic: z.string().trim().min(1).describe("The university policy topic to look up (e.g., attendance, examination, fees, library, assignments, scholarship).")
})

export const helpdeskAgentSchemaResponseFormat = z.object({
    response: z.string().describe("Final helpful answer for the student grounded only in retrieved tool information.")
})