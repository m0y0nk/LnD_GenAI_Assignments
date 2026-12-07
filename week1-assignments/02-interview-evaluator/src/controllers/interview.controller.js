import { evaluateCandidateResponse } from '../services/interview.service.js'
import { candidateRequestSchema } from '../schemas/evaluation.schema.js'

export const evaluateCandidate = async (req, res) => {
    try {
        const valResult = candidateRequestSchema.safeParse(req.body)

        if (!valResult.success) {
            return res.status(400).json({
                message: "needs non-empty topic, difficulty, question and candidate answer."
            })
        }

        const { topic, difficulty, question, candidateAnswer, referenceAnswer } = valResult.data

        const response = await evaluateCandidateResponse(
            topic,
            difficulty,
            question,
            candidateAnswer,
            referenceAnswer || ""
        )

        if (!response || typeof response !== "string" || !response.trim()) {
            return res.status(502).json({ message: "AI Server error." })
        }

        return res.status(200).json({ response })
    } catch (error) {
        console.error(error);
        return res.status(502).json({ message: "AI Server error." });
    }
}