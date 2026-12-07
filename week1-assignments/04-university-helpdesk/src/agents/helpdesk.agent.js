import "dotenv/config"
import llm from "../config/llm.js"
import { getUniversityInformationTool } from "../tools/university.tool.js"
import { createAgent } from "langchain"
import { helpdeskAgentSchemaResponseFormat } from "../schemas/helpdesk.schema.js"
import { HELPDESK_SYSTEM_PROMPT } from "../prompts/helpdesk.prompt.js"

const helpdeskAgent = createAgent({
    model: llm,
    systemPrompt: HELPDESK_SYSTEM_PROMPT,
    tools: [getUniversityInformationTool],
    name: "UniversityHelpdeskAgent",
    responseFormat: helpdeskAgentSchemaResponseFormat
})

export default helpdeskAgent
