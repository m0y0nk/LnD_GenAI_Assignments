import { z } from 'zod'

export const candidateRequestSchema = z.object({
    topic: z.string().trim().min(1, "Topic is required."),
    difficulty: z.string().trim().min(1, "Difficulty is required."),
    question: z.string().trim().min(1, "Question is required."),
    candidateAnswer: z.string().trim().min(1, "Candidate answer is required."),
    referenceAnswer: z.string().trim().optional()
})