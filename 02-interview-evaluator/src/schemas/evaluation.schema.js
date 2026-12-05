import { z } from 'zod'

export const candidateRequestSchema = z.object({
    topic: z.string(),
    difficulty: z.string(),
    question: z.string(),
    candidateAnswer: z.string()
})