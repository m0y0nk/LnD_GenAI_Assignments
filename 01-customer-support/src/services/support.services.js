import client from "../config/gemini.js"
import { generateSupportPrompt } from "../prompts/support.prompts.js"
import "dotenv/config"

export const generateSupportReply = async (customerName, complaint, tone) => {
    try {
        const prompt = await generateSupportPrompt(customerName, complaint, tone);
        const interaction = await client.models.generateContent({
            model: process.env.GEMINI_MODEL,
            contents: prompt,
        })

        return interaction.text
    } catch (error) {
        console.log("Error in generating support reply", error);
        throw error 
    }
}