import { ChatGoogle } from "@langchain/google";
import "dotenv/config";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing from environment variables.");
}

const parsedTemp = Number(process.env.TEMPERATURE);
const temperature = Number.isFinite(parsedTemp) ? parsedTemp : 0.1;

const llm = new ChatGoogle({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    temperature
});

export default llm;