import "dotenv/config";
import { createAgent } from "langchain";
import llm from "../config/llm.js";
import tavilySearchTool from "../config/tavily.js";
import { SHOPPING_SYSTEM_PROMPT } from "../prompts/shopping.prompt.js";
import { shoppingAgentResponseSchema } from "../schemas/shopping.schema.js";
import {
  calculateBundleCostTool,
  checkStockTool,
  filterProductsTool,
  searchProductTool
} from "../tools/shopping.tools.js";

const shoppingAgent = createAgent({
  model: llm,
  systemPrompt: SHOPPING_SYSTEM_PROMPT,
  tools: [
    searchProductTool,
    filterProductsTool,
    checkStockTool,
    calculateBundleCostTool,
    tavilySearchTool
  ],
  name: "ShoppingAdvisorAgent",
  responseFormat: shoppingAgentResponseSchema
});

export default shoppingAgent;
