import helpdeskAgent from "../agents/helpdesk.agent.js";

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

export const askHelpdeskAgent = async (prompt) => {
    try {
        const result = await helpdeskAgent.invoke({
            messages: [{ role: "user", content: prompt }]
        });

        if (Array.isArray(result?.messages)) {
            const toolCalls = result.messages
                .filter((m) => Array.isArray(m?.tool_calls) && m.tool_calls.length > 0)
                .flatMap((m) => m.tool_calls.map((tc) => `${tc.name}(${JSON.stringify(tc.args)})`));
            console.log("[UniversityHelpdeskAgent] Tool calls:", toolCalls.length ? toolCalls : "none");
        }

        const finalText = extractFinalText(result);
        if (!finalText) {
            throw new Error("Empty response from UniversityHelpdeskAgent");
        }

        return finalText;
    } catch (error) {
        console.error("Error in askHelpdeskAgent:", error);
        throw error;
    }
};
