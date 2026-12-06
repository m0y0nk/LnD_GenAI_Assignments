import { ChatGoogle } from "@langchain/google"
import "dotenv/config"

const llm = new ChatGoogle({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-3.5-flash-lite",
})

export default llm