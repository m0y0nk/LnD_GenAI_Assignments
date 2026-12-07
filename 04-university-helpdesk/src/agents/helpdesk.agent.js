import { z } from "zod"
import "dotenv/config"
import llm from "../config/llm.js"
import { getUniversityInformationTool } from "../tools/university.tool.js"
import { createAgent } from "langchain"
import { helpdeskAgentSchemaResponseFormat } from "../schemas/helpdesk.schema.js"

const helpdeskAgent = createAgent({
    model: llm,
    prompt: "You are a university helpdesk agent that answers questions regarding university topics, in the response also include the tool evidence you used to generate the answer",
    tools: [getUniversityInformationTool],
    responseFormat: helpdeskAgentSchemaResponseFormat
})

export default helpdeskAgent
