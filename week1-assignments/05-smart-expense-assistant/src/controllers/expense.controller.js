import { expenseChatRequestSchema } from "../schemas/expense.schema.js";
import { askExpenseAgent } from "../services/expense.service.js";

export const chatWithExpenseAssistant = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object."
      });
    }

    const parseResult = expenseChatRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Invalid input: non-empty prompt string is required."
      });
    }

    const { prompt, authorizeExpenseWrite } = parseResult.data;
    const response = await askExpenseAgent(prompt, { authorizeExpenseWrite });

    if (!response || typeof response !== "string" || !response.trim()) {
      return res.status(502).json({
        error: "AI Server error."
      });
    }

    return res.status(200).json({ response });
  } catch (error) {
    console.error("Error in chatWithExpenseAssistant controller:", error);
    return res.status(502).json({
      error: "AI Server error."
    });
  }
};
