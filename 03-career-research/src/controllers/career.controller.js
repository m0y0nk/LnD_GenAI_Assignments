import { analyzeCareerSchema } from '../schemas/career.schema.js'
import { analyzeCareerSpecs } from '../services/career.service.js'

export const analyzeCareer = async (req, res) => {
    
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({
            error: "Request body is missing"
        })
    }

    const requestBody = req.body
    const parseResult = analyzeCareerSchema.safeParse(requestBody)

    if (!parseResult.success) {
        return res.status(400).json({
            error: parseResult.error.issues
        })
    }

    const { targetRole, currentSkills, experienceLevel, location } = requestBody
    const response = await analyzeCareerSpecs(targetRole, currentSkills, experienceLevel, location)

    return res.status(200).json({
        response: response
    })
}