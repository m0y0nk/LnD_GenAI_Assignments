import { evaluateCandidateResponse } from '../services/interview.service.js'
import { z } from 'zod'
import { candidateRequestSchema } from '../schemas/evaluation.schema.js'

export const evaluateCandidate = async (req, res) => {
    try {
        const request = req.body
        const valResult = candidateRequestSchema.safeParse(request)
        
        if (!valResult.success) {
            return res.status(400).json({
                "message": "needs non-empty topic, difficulty, question and candidate answer."
            })
        }

        const response = await evaluateCandidateResponse(request.topic, request.difficulty, request.question, request.candidateAnswer)

        return res.status(200).json(response)
    } catch (error) {
        return res.status(400).json({error: "hakunamatata"})
    }
}