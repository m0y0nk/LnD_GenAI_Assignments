// import { generateSupportReply } from "../services/support.service.js";
import { ALLOWED_TONES } from "../prompts/support.prompts.js";

export const generateReply = async (req, res, next) => {
    try {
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

        // have to implement this part, in reality we'll send the request to llm 
        return res.status(200).json({
            response: "Hello from the support team!"
        });

    } catch (error) {
        console.error("Error generating support reply:", error);

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};
