import { generateSupportReply } from "../services/support.services.js";
import { ALLOWED_TONES } from "../prompts/support.prompts.js";

export const generateReply = async (req, res, next) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                error: "Invalid input: Request body must be an object."
            });
        }
        const { customerName, complaint, tone } = req.body;

        if (!customerName || !complaint || !tone) {
            return res.status(400).json({
                error: "Missing required fields: customerName, complaint, and tone are required."
            });
        }

        if (
            typeof customerName !== "string" ||
            typeof complaint !== "string" ||
            typeof tone !== "string"
        ) {
            return res.status(400).json({
                error: "Invalid input: All fields must be strings."
            });
        }

        if (
            !customerName.trim() ||
            !complaint.trim() ||
            !tone.trim()
        ) {
            return res.status(400).json({
                error: "Invalid input: Fields cannot contain only whitespace."
            });
        }

        if (!ALLOWED_TONES.includes(tone.trim())) {
            return res.status(400).json({
                error: `Invalid tone. Allowed values: ${ALLOWED_TONES.join(", ")}.`
            });
        }

        const response = await generateSupportReply(customerName.trim(), complaint.trim(), tone.trim());
        if (!response.trim()) {
            return res.status(502).json({
                error: "AI Server error."
            });
        }

        return res.status(200).json({
            response
        });

    } catch (error) {
        console.error("Error generating support reply:", error);

        return res.status(502).json({
            error: "AI Server error."
        });
    }
};
