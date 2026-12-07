import { z } from "zod";

export const expenseChatRequestSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required."),
  authorizeExpenseWrite: z.boolean().optional().default(false)
});

export const emptyToolInputSchema = z.object({});

export const getCategoryExpensesSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1)
    .describe("The expense category to look up (e.g., food, travel, shopping, entertainment, utilities).")
});

export const getBudgetStatusSchema = z.object({
  proposedAmount: z
    .number()
    .finite()
    .nonnegative()
    .optional()
    .describe("Optional proposed additional expense amount in INR to check if it fits within the remaining budget.")
});

export const addExpenseSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1)
    .describe("The expense category to record (e.g., food, travel, shopping, entertainment, utilities)."),
  amount: z
    .number()
    .finite()
    .positive()
    .describe("Positive finite expense amount in INR."),
  userConfirmed: z
    .boolean()
    .describe("Whether the user explicitly confirmed adding this expense.")
});

export const expenseAgentResponseSchema = z.object({
  response: z
    .string()
    .describe("Final natural-language answer grounded strictly in verified tool outputs.")
});
