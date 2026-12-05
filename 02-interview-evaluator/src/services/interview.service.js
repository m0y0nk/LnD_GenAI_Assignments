import llm from '../config/llm.js'
import { SystemMessage, HumanMessage } from '@langchain/core/messages'

export const evaluateCandidateResponse = async (topic, difficulty, question, candidateAnswer) => {
    try {
        const response = await llm.invoke([
            // prompt part is remaining right now
            new SystemMessage("You have to ragebait user!"),
            new HumanMessage(`
                Topic: ${topic},
                Difficulty: ${difficulty},
                Question: ${question},
                Candidate Answer: ${candidateAnswer}
            `)
        ])
        return response.text
    } catch (error) {
        console.error("Error in evaluating candidate response:", error)
    }
}