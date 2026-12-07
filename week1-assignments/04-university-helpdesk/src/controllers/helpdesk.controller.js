import { helpdeskChatRequestSchema } from "../schemas/helpdesk.schema.js";
import { askHelpdeskAgent } from "../services/helpdesk.service.js";

export const chatWithHelpdesk = async (req, res) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                error: "Request body must be a JSON object."
            });
        }

        const parseResult = helpdeskChatRequestSchema.safeParse(req.body);
        if (!parseResult.success) {
            return res.status(400).json({
                error: "Invalid input: non-empty prompt string is required."
            });
        }

        const { prompt } = parseResult.data;
        const response = await askHelpdeskAgent(prompt);

        if (!response || typeof response !== "string" || !response.trim()) {
            return res.status(502).json({
                error: "AI Server error."
            });
        }

        return res.status(200).json({ response });
    } catch (error) {
        console.error("Error in chatWithHelpdesk controller:", error);
        return res.status(502).json({
            error: "AI Server error."
        });
    }
};
