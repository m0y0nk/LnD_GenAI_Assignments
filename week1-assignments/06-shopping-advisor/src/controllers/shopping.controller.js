import { shoppingChatRequestSchema } from "../schemas/shopping.schema.js";
import { askShoppingAgent } from "../services/shopping.service.js";

export const chatWithShoppingAdvisor = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        error: "Request body must be a JSON object."
      });
    }

    const parseResult = shoppingChatRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Invalid input: non-empty prompt string is required."
      });
    }

    const { prompt } = parseResult.data;
    const response = await askShoppingAgent(prompt);

    if (!response || typeof response !== "string" || !response.trim()) {
      return res.status(502).json({
        error: "AI Server error."
      });
    }

    return res.status(200).json({ response });
  } catch (error) {
    console.error("Error in chatWithShoppingAdvisor controller:", error);
    return res.status(502).json({
      error: "AI Server error."
    });
  }
};
