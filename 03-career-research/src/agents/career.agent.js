import { createAgent } from "langchain"
import searchTool from "../config/tavily.js"
import llm from "../config/llm.js"
import { z } from "zod"

const answerFormat = z.object({
    // have to update the schema and prompt structure
    userQuery: z.string(),
    answer: z.string()
})

const researchAgent = createAgent({
    model: llm,
    tools: [searchTool],
    prompt: "You are a agent that answers by looking up the internet",
    name: "CareerResearchAgent",
    responseFormat: answerFormat
})

export default researchAgent