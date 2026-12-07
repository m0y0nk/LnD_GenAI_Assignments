import llm from '../config/llm.js'
import { SystemMessage, HumanMessage } from '@langchain/core/messages'
import { INTERVIEW_EVALUATOR_SYSTEM_PROMPT, generateInterviewMessage } from '../prompts/evaluator.prompt.js'

export const evaluateCandidateResponse = async (topic, difficulty, question, candidateAnswer, referenceAnswer) => {
    try {
        const message = await generateInterviewMessage({
            topic,
            difficulty,
            question,
            candidateAnswer,
            referenceAnswer
        });
        const messages = [
            new SystemMessage(INTERVIEW_EVALUATOR_SYSTEM_PROMPT),
            new HumanMessage(message)
        ];

        const response = await llm.invoke(messages);
        if (!response?.text || typeof response.text !== "string" || !response.text.trim()) {
            throw new Error("Empty response from AI model");
        }

        return response.text;
    } catch (error) {
        console.error("Error in evaluating candidate response:", error);
        throw error;
    }
}