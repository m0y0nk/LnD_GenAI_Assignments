import { z } from "zod"
import { universityInformation } from '../data/university.data.js'

export const getUniversityInformationToolSchema = z.object({
    topic: z.string().describe("The topic you want to search information about in the university records.")
})