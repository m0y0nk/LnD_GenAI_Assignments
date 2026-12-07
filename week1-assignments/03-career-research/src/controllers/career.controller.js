import { analyzeCareerSchema } from '../schemas/career.schema.js'
import { analyzeCareerSpecs } from '../services/career.service.js'

export const analyzeCareer = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                error: "Request body must be a JSON object"
            })
        }

        const parseResult = analyzeCareerSchema.safeParse(req.body)

        if (!parseResult.success) {
            return res.status(400).json({
                error: parseResult.error.issues
            })
        }

        const { targetRole, currentSkills, experienceLevel, location, weeksAvailable } = parseResult.data
        const response = await analyzeCareerSpecs(
            targetRole,
            currentSkills,
            experienceLevel,
            location,
            weeksAvailable
        )

        if (!response || typeof response !== "string" || !response.trim()) {
            return res.status(502).json({
                error: "AI Server error."
            })
        }

        return res.status(200).json({
            response
        })
    } catch (error) {
        console.error("Error in analyzeCareer controller:", error)
        return res.status(502).json({
            error: "AI Server error."
        })
    }
}