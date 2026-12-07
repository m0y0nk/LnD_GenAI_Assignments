import "dotenv/config";
import { createAgent } from "langchain";
import llm from "../config/llm.js";
import { EXPENSE_SYSTEM_PROMPT } from "../prompts/expense.prompt.js";
import { expenseAgentResponseSchema } from "../schemas/expense.schema.js";
import {
  createAddExpenseTool,
  getBudgetStatusTool,
  getCategoryExpensesTool,
  getExpenseBreakdownTool,
  getTotalExpensesTool
} from "../tools/expense.tools.js";

export const createExpenseAgent = ({ authorizeExpenseWrite = false } = {}) => {
  return createAgent({
    model: llm,
    systemPrompt: EXPENSE_SYSTEM_PROMPT,
    tools: [
      getTotalExpensesTool,
      getCategoryExpensesTool,
      getExpenseBreakdownTool,
      getBudgetStatusTool,
      createAddExpenseTool({ isAuthorized: authorizeExpenseWrite })
    ],
    name: "SmartExpenseAssistant",
    responseFormat: expenseAgentResponseSchema
  });
};
