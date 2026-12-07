import { z } from "zod";

export const shoppingChatRequestSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required.")
});

export const searchProductSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(1)
    .describe("Product name or partial name to look up in the store catalogue (e.g., 'MacBook Air', 'ASUS Vivobook').")
});

export const filterProductsSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1)
    .describe("Product category to filter by (e.g., 'laptop', 'accessories')."),
  maxPrice: z
    .number()
    .finite()
    .nonnegative()
    .optional()
    .describe("Optional inclusive maximum price in INR."),
  minRamGB: z
    .number()
    .finite()
    .positive()
    .optional()
    .describe("Optional minimum RAM capacity in GB (e.g., 8 or 16).")
});

export const checkStockSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(1)
    .describe("Product name to check store stock availability for.")
});

export const calculateBundleCostSchema = z.object({
  items: z
    .array(
      z.object({
        productName: z.string().trim().min(1).describe("Product name from the store catalogue."),
        quantity: z.number().int().positive().default(1).describe("Positive integer quantity.")
      })
    )
    .min(1)
    .describe("List of selected products and quantities to price together."),
  maxBudget: z
    .number()
    .finite()
    .nonnegative()
    .optional()
    .describe("Optional budget in INR to check against the combined bundle cost.")
});

export const shoppingAgentResponseSchema = z.object({
  response: z
    .string()
    .describe("Final natural-language response grounded in store tools and external search results when applicable.")
});
