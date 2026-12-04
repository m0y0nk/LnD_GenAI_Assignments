import { GoogleGenAI } from "@google/genai";
import "dotenv/config"

const client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL
})

export default client