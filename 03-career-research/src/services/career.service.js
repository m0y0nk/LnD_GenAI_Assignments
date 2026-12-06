import researchAgent from "../agents/career.agent.js"
import { createCareerPrompt } from '../prompts/career.prompt.js'

const extractFinalText = (agentResult) => {
    const structuredText = agentResult?.structuredResponse?.response;
    if (typeof structuredText === "string" && structuredText.trim()) {
        return structuredText.trim();
    }

    const messages = agentResult?.messages;
    if (Array.isArray(messages)) {
        for (let i = messages.length - 1; i >= 0; i--) {
            const msg = messages[i];
            const msgType = typeof msg?._getType === "function" ? msg._getType() : msg?.type;
            if (msgType === "ai") {
                const text = typeof msg.text === "string"
                    ? msg.text
                    : typeof msg.content === "string"
                        ? msg.content
                        : "";
                if (text.trim()) {
                    return text.trim();
                }
            }
        }
    }

    return "";
};

export const analyzeCareerSpecs = async (
    targetRole,
    currentSkills,
    experienceLevel,
    location,
    weeksAvailable
) => {
    try {
        const message = createCareerPrompt(
            targetRole,
            currentSkills,
            experienceLevel,
            location,
            weeksAvailable
        );

        const result = await researchAgent.invoke({
            messages: [{ role: "user", content: message }]
        });

        if (Array.isArray(result?.messages)) {
            const toolCalls = result.messages
                .filter((m) => Array.isArray(m?.tool_calls) && m.tool_calls.length > 0)
                .flatMap((m) => m.tool_calls.map((tc) => tc.name));
            console.log("[CareerResearchAgent] Tool calls executed:", toolCalls.length ? toolCalls : "none");
        }

        const finalText = extractFinalText(result);
        if (!finalText) {
            throw new Error("Empty response from CareerResearchAgent");
        }

        return finalText;
    } catch (error) {
        console.error("Error in analyzing career specs:", error);
        throw error;
    }
}