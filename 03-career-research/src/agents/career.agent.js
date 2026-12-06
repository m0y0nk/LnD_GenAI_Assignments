import { createAgent } from "langchain"
import { RESEARCH_AGENT_SYSTEM_PROMPT } from '../prompts/career.prompt.js'
import { researchAgentResponseSchema } from '../schemas/career.schema.js'
import searchTool from "../config/tavily.js"
import llm from "../config/llm.js"

const researchAgent = createAgent({
    model: llm,
    tools: [searchTool],
    systemPrompt: RESEARCH_AGENT_SYSTEM_PROMPT,
    name: "CareerResearchAgent",
    responseFormat: researchAgentResponseSchema
})

export default researchAgent